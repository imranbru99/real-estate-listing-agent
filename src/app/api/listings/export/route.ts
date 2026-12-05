import { NextResponse } from "next/server";
import { csvEscape } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { formatBaths } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !can(user, "export.listings")) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const listings = await prisma.listing.findMany({
    include: { agent: true, copy: true },
    orderBy: { createdAt: "desc" },
  });
  const header = [
    "address",
    "city",
    "state",
    "postal_code",
    "price_cents",
    "beds",
    "baths",
    "sqft",
    "property_type",
    "status",
    "neighborhood",
    "highlights",
    "agent_email",
    "headline",
    "copy_status",
  ];
  const lines = [header.join(",")];
  for (const row of listings) {
    lines.push(
      [
        row.address,
        row.city,
        row.state,
        row.postalCode,
        row.priceCents,
        row.beds,
        formatBaths(row.baths),
        row.sqft,
        row.propertyType,
        row.status,
        row.neighborhood,
        row.highlights.replace(/\s+/g, " "),
        row.agent.email,
        row.copy?.headline ?? "",
        row.copy?.status ?? "",
      ]
        .map((value) => csvEscape(value))
        .join(","),
    );
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="listings.csv"',
      "Cache-Control": "no-store",
    },
  });
}

import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteOpenHouseAction } from "@/server/listing-actions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function OpenHousesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("openhouses.manage");
  const query = await searchParams;
  const rows = await prisma.openHouse.findMany({
    include: { listing: true },
    orderBy: { start: "asc" },
  });
  return (
    <>
      <PageIntro eyebrow="Calendar" title="Open houses" lede="Times are stored in UTC. Add a window from the listing page." />
      <Flash error={query.error} notice={query.notice} />
      <ul className="grid gap-3">
        {rows.length === 0 ? <li className="text-sm text-muted">No open houses yet.</li> : null}
        {rows.map((row) => (
          <li key={row.id} className={`${panelClass} flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <p className="font-semibold">{formatWhen(row.start)} – {formatWhen(row.end)} UTC</p>
              <p className="text-sm">
                <Link className="text-brand" href={`/admin/listings/${row.listingId}`}>{row.listing.address}</Link>
                {row.note ? ` · ${row.note}` : ""}
              </p>
            </div>
            <form action={deleteOpenHouseAction}>
              <input type="hidden" name="id" value={row.id} />
              <input type="hidden" name="returnTo" value="/admin/open-houses" />
              <input type="hidden" name="confirm" value="yes" />
              <SubmitButton label="Delete" pendingLabel="Deleting…" variant="danger" />
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

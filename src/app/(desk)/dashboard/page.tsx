import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { Flash, PageIntro, StatusBadge, panelClass, btnPrimary } from "@/components/ui";
import { requireUser } from "@/server/session";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const listings = await prisma.listing.findMany({
    where: { agentId: user.id },
    include: { copy: true },
    orderBy: { updatedAt: "desc" },
  });
  const counts = {
    draft: listings.filter((row) => row.status === "draft").length,
    active: listings.filter((row) => row.status === "active").length,
    pending: listings.filter((row) => row.status === "pending").length,
    sold: listings.filter((row) => row.status === "sold").length,
  };
  return (
    <>
      <PageIntro
        eyebrow="Agent desk"
        title={`Hello, ${user.name.split(" ")[0]}`}
        lede="These are the listings assigned to you. Queue a description when the facts are ready, then ask a broker to approve the wording."
      />
      <Flash error={query.error} notice={query.notice} />
      <div className="grid gap-3 sm:grid-cols-4">
        {Object.entries(counts).map(([status, count]) => (
          <div key={status} className={panelClass}>
            <StatusBadge value={status} />
            <p className="mt-2 font-display text-3xl">{count}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex gap-3">
        <Link className={btnPrimary} href="/my-listings/new">New listing</Link>
        <Link className="inline-flex min-h-11 items-center text-brand" href="/my-listings">All of my listings</Link>
      </div>
      <ul className="mt-6 grid gap-3">
        {listings.slice(0, 5).map((listing) => (
          <li key={listing.id} className={`${panelClass} flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <Link className="font-semibold" href={`/my-listings/${listing.id}`}>{listing.address}</Link>
              <p className="text-sm text-muted">{listing.city} · {formatPrice(listing.priceCents)}</p>
            </div>
            <StatusBadge value={listing.copy?.status ?? listing.status} />
          </li>
        ))}
      </ul>
    </>
  );
}

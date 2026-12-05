import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { Flash, PageIntro, StatusBadge, btnPrimary, panelClass } from "@/components/ui";
import { requirePermission } from "@/server/session";

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("listings.read.all");
  const query = await searchParams;
  const listings = await prisma.listing.findMany({
    include: { agent: true, copy: true },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <PageIntro eyebrow="Register" title="All listings" lede="Every status is here, including drafts that the public site hides." />
      <Flash error={query.error} notice={query.notice} />
      <Link className={btnPrimary} href="/admin/listings/new">New listing</Link>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-2 pr-3">Address</th>
              <th className="py-2 pr-3">City</th>
              <th className="py-2 pr-3">Price</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 pr-3">Copy</th>
              <th className="py-2">Agent</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((listing) => (
              <tr key={listing.id} className="border-b border-line">
                <td className="py-3 pr-3">
                  <Link className="font-semibold" href={`/admin/listings/${listing.id}`}>{listing.address}</Link>
                  <div className="text-muted">{listing.neighborhood}</div>
                </td>
                <td className="py-3 pr-3">{listing.city}</td>
                <td className="py-3 pr-3">{formatPrice(listing.priceCents)}</td>
                <td className="py-3 pr-3"><StatusBadge value={listing.status} /></td>
                <td className="py-3 pr-3">{listing.copy ? <StatusBadge value={listing.copy.status} /> : "—"}</td>
                <td className="py-3">{listing.agent.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {listings.length === 0 ? <p className={`${panelClass} mt-4 text-sm`}>No listings yet.</p> : null}
    </>
  );
}

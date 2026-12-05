import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatBaths, formatPrice } from "@/lib/format";
import { EmptyState, Flash, PageIntro, StatusBadge, btnPrimary, panelClass } from "@/components/ui";
import { requireUser } from "@/server/session";
import { can } from "@/lib/permissions";
import { redirect } from "next/navigation";

export default async function MyListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const user = await requireUser();
  if (!can(user, "listings.read.own") && !can(user, "listings.read.all")) redirect("/forbidden");
  const query = await searchParams;
  const listings = await prisma.listing.findMany({
    where: { agentId: user.id },
    include: { copy: true, photos: true },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <PageIntro eyebrow="Listings" title="My listings" lede="Create a file, add photo captions, and queue a description from the facts." />
      <Flash error={query.error} notice={query.notice} />
      <Link className={btnPrimary} href="/my-listings/new">New listing</Link>
      <div className="mt-6 grid gap-3">
        {listings.length === 0 ? (
          <EmptyState title="No listings yet" body="Start with the address, price, and room counts. Highlights can wait until you have them." href="/my-listings/new" action="Create a listing" />
        ) : null}
        {listings.map((listing) => (
          <article key={listing.id} className={`${panelClass} flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <h2 className="font-display text-2xl">
                <Link href={`/my-listings/${listing.id}`}>{listing.address}</Link>
              </h2>
              <p className="text-sm text-muted">
                {listing.city} · {listing.neighborhood} · {formatPrice(listing.priceCents)} · {listing.beds} bd · {formatBaths(listing.baths)} ba · {listing.photos.length} photos
              </p>
            </div>
            <div className="flex gap-2">
              <StatusBadge value={listing.status} />
              {listing.copy ? <StatusBadge value={listing.copy.status} /> : null}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

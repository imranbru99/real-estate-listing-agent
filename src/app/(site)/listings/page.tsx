import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { PROPERTY_TYPES } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatBaths, formatNumber, formatPrice } from "@/lib/format";
import { PublicSection, inputClass, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Active listings",
  description: "Homes currently marked active, with price, beds, baths, area, and an approved description when a broker has signed off.",
};

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; type?: string }>;
}) {
  const query = await searchParams;
  const city = (query.city || "").trim();
  const type = PROPERTY_TYPES.find((item) => item === query.type) ?? "";
  const listings = await prisma.listing.findMany({
    where: {
      status: "active",
      ...(city ? { city: { contains: city } } : {}),
      ...(type ? { propertyType: type } : {}),
    },
    include: { copy: true, photos: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <PublicSection>
      <h1 className="font-display text-5xl">Active listings</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Only listings marked active appear here. Draft, pending, and sold files stay on the agent desk.
      </p>
      <form className="mt-6 flex flex-wrap items-end gap-3" method="get">
        <label className="grid gap-1 text-sm">
          <span className="font-semibold">City</span>
          <input className={inputClass} name="city" defaultValue={city} placeholder="Portland" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold">Type</span>
          <select className={inputClass} name="type" defaultValue={type}>
            <option value="">Any</option>
            {PROPERTY_TYPES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <button className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink" type="submit">
          Filter
        </button>
      </form>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {listings.length === 0 ? <p className="text-sm text-muted">No active listings match that filter.</p> : null}
        {listings.map((listing) => {
          const photo = listing.photos[0];
          const title = listing.copy?.status === "approved" ? listing.copy.headline : `${listing.address}, ${listing.city}`;
          return (
            <article key={listing.id} className={panelClass}>
              {photo ? (
                <Image src={photo.path} alt={photo.caption} width={800} height={500} className="mb-4 h-48 w-full rounded-xl object-cover" unoptimized />
              ) : null}
              <p className="text-sm text-muted">{listing.neighborhood} · {listing.city}{listing.state ? `, ${listing.state}` : ""}</p>
              <h2 className="mt-1 font-display text-3xl">
                <Link href={`/listings/${listing.id}`}>{title}</Link>
              </h2>
              <p className="mt-2">
                {formatPrice(listing.priceCents)} · {listing.beds} bd · {formatBaths(listing.baths)} ba · {formatNumber(listing.sqft)} sq ft · {listing.propertyType}
              </p>
            </article>
          );
        })}
      </div>
    </PublicSection>
  );
}

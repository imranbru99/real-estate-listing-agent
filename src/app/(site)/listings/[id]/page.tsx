import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatBaths, formatNumber, formatPrice, formatWhen } from "@/lib/format";
import { JsonLd } from "@/components/json-ld";
import { PublicSection, panelClass } from "@/components/ui";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const listing = await prisma.listing.findFirst({ where: { id, status: "active" }, include: { copy: true } });
  if (!listing) return { title: "Listing" };
  const title = listing.copy?.status === "approved" ? listing.copy.headline : `${listing.address}, ${listing.city}`;
  const description = `${listing.beds} bedrooms, ${formatBaths(listing.baths)} baths, ${formatNumber(listing.sqft)} square feet in ${listing.neighborhood}. ${formatPrice(listing.priceCents)}.`;
  return { title, description };
}

export default async function ListingDetailPage({ params }: Params) {
  const { id } = await params;
  const listing = await prisma.listing.findFirst({
    where: { id, status: "active" },
    include: {
      copy: true,
      photos: { orderBy: { sortOrder: "asc" } },
      openHouses: { where: { end: { gte: new Date() } }, orderBy: { start: "asc" } },
      agent: { select: { name: true, brokerage: true } },
    },
  });
  if (!listing) notFound();
  const approved = listing.copy?.status === "approved" ? listing.copy : null;
  const title = approved?.headline ?? `${listing.address}, ${listing.city}`;
  const base = process.env.APP_URL || "http://localhost:3000";

  return (
    <PublicSection>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "RealEstateListing",
          name: title,
          url: `${base}/listings/${listing.id}`,
          description: approved?.body ?? `${listing.propertyType} in ${listing.neighborhood}.`,
          datePosted: listing.createdAt.toISOString(),
          offers: {
            "@type": "Offer",
            price: (listing.priceCents / 100).toFixed(2),
            priceCurrency: "USD",
          },
        }}
      />
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">{listing.neighborhood}</p>
      <h1 className="mt-2 font-display text-5xl">{title}</h1>
      <p className="mt-3 text-lg">
        {formatPrice(listing.priceCents)} · {listing.beds} bd · {formatBaths(listing.baths)} ba · {formatNumber(listing.sqft)} sq ft
      </p>
      <p className="mt-1 text-sm text-muted">
        {listing.address}, {listing.city}{listing.state ? `, ${listing.state}` : ""} {listing.postalCode} · {listing.propertyType}
      </p>
      <p className="mt-1 text-sm text-muted">
        Listed by {listing.agent.name}
        {listing.agent.brokerage ? `, ${listing.agent.brokerage}` : ""}
      </p>

      <div className="mt-8 grid gap-4">
        {approved ? (
          approved.body.split(/\n\n+/).map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="max-w-3xl text-base leading-7">{paragraph}</p>
          ))
        ) : (
          <p className="max-w-3xl text-muted">
            The agent has not published a written description yet. The counts above are the listing record: {listing.beds} bedrooms, {formatBaths(listing.baths)} bathrooms, and {formatNumber(listing.sqft)} square feet in {listing.neighborhood}.
          </p>
        )}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-3xl">Photos</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {listing.photos.length === 0 ? <p className="text-sm text-muted">No photos have been captioned for this listing.</p> : null}
          {listing.photos.map((photo) => (
            <figure key={photo.id} className={panelClass}>
              <Image src={photo.path} alt={photo.caption} width={800} height={500} className="h-auto w-full rounded-xl" unoptimized />
              <figcaption className="mt-3 text-sm">
                <span className="font-semibold">{photo.room}. </span>
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-3xl">Open houses</h2>
        <ul className="mt-4 grid gap-3">
          {listing.openHouses.length === 0 ? <li className="text-sm text-muted">No upcoming open house is on the calendar.</li> : null}
          {listing.openHouses.map((row) => (
            <li key={row.id} className={panelClass}>
              <p className="font-semibold">{formatWhen(row.start)} – {formatWhen(row.end)} UTC</p>
              {row.note ? <p className="mt-1 text-sm text-muted">{row.note}</p> : null}
            </li>
          ))}
        </ul>
      </section>
    </PublicSection>
  );
}

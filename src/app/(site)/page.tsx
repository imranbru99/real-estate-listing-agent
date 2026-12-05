import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatBaths, formatNumber, formatPrice } from "@/lib/format";
import { publicBrand } from "@/lib/settings";
import { JsonLd } from "@/components/json-ld";
import { btnPrimary, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Listing descriptions that follow the facts",
  description:
    "Cedarline helps agents record beds, baths, area, neighborhood, and photo captions, then drafts a listing description a broker can approve.",
};

export default async function HomePage() {
  const brand = await publicBrand();
  const [featured, testimonials, plans] = await Promise.all([
    prisma.listing.findMany({
      where: { status: "active" },
      include: {
        copy: true,
        photos: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
      orderBy: { priceCents: "desc" },
      take: 3,
    }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: brand.companyName,
          email: brand.supportEmail,
          url: process.env.APP_URL || "http://localhost:3000",
          description: "Listing description and photo records for working agents and brokers.",
        }}
      />
      <section className="border-b border-line bg-elev">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">For listing agents</p>
            <h1 className="mt-3 font-display text-5xl leading-tight">Write the listing from the facts you already collected.</h1>
            <p className="mt-4 max-w-xl text-lg text-muted">
              {brand.companyName} keeps the address, price, beds, baths, square feet, neighborhood, and highlights in one record.
              A template writer turns those fields into a description. Photo captions stay attached to a room and a local image path.
              Nothing is pushed to an MLS.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link className={btnPrimary} href="/listings">See active listings</Link>
              <Link className="inline-flex min-h-11 items-center text-brand" href="/register">Open an agent account</Link>
            </div>
          </div>
          <div className={panelClass}>
            <p className="text-sm font-semibold text-accent">What the writer uses</p>
            <ul className="mt-3 grid gap-2 text-sm">
              <li>Bedroom count, including a studio entered as zero</li>
              <li>Baths in half-bath steps, so 2.5 stays 2.5</li>
              <li>Living area in square feet</li>
              <li>Neighborhood and city on the headline</li>
              <li>Highlight lines you typed, quoted as facts rather than invented features</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">Active listings</h2>
          <Link className="text-sm text-brand" href="/listings">All active homes</Link>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {featured.map((listing) => {
            const photo = listing.photos[0];
            const title = listing.copy?.status === "approved" ? listing.copy.headline : `${listing.neighborhood} ${listing.propertyType.toLowerCase()}`;
            return (
              <article key={listing.id} className={panelClass}>
                {photo ? (
                  <Image src={photo.path} alt={photo.caption} width={640} height={400} className="mb-4 h-40 w-full rounded-xl object-cover" unoptimized />
                ) : null}
                <p className="text-sm text-muted">{listing.city}{listing.state ? `, ${listing.state}` : ""} · {listing.neighborhood}</p>
                <h3 className="mt-1 font-display text-2xl">
                  <Link href={`/listings/${listing.id}`}>{title}</Link>
                </h3>
                <p className="mt-2 text-sm">
                  {formatPrice(listing.priceCents)} · {listing.beds} bd · {formatBaths(listing.baths)} ba · {formatNumber(listing.sqft)} sq ft
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="bg-elev">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 md:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote key={item.id} className={panelClass}>
              <p className="text-base leading-7">“{item.quote}”</p>
              <footer className="mt-4 text-sm">
                <p className="font-semibold">{item.name}</p>
                <p className="text-muted">{item.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-3xl">Desks for a solo agent or a brokerage</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className={`${panelClass} ${plan.highlighted ? "ring-2 ring-brand" : ""}`}>
              <h3 className="font-display text-2xl">{plan.name}</h3>
              <p className="mt-2 text-3xl font-semibold">{plan.price}<span className="text-base font-normal text-muted"> {plan.period}</span></p>
              <p className="mt-2 text-sm text-muted">{plan.description}</p>
            </article>
          ))}
        </div>
        <Link className="mt-6 inline-block text-brand" href="/pricing">Compare plans</Link>
      </section>
    </>
  );
}

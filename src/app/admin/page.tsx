import Link from "next/link";
import { LISTING_STATUSES, PROPERTY_TYPES, labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatNumber, formatPrice } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";
import { BarList } from "@/components/charts";
import { PageIntro, panelClass } from "@/components/ui";

export default async function AdminHomePage() {
  const user = await requireDesk();
  const listings = can(user, "listings.read.all") ? await prisma.listing.findMany() : [];
  const [users, pendingCopy, pendingJobs] = await Promise.all([
    prisma.user.count(),
    prisma.listingCopy.count({ where: { status: "draft" } }),
    prisma.job.count({ where: { status: "pending" } }),
  ]);
  const byStatus = LISTING_STATUSES.map((status) => {
    const value = listings.filter((row) => row.status === status).length;
    return { label: labelOf(status), value, display: String(value) };
  });
  const byType = PROPERTY_TYPES.map((type) => {
    const rows = listings.filter((row) => row.propertyType === type);
    const average = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.priceCents, 0) / rows.length) : 0;
    return { label: type, value: average, display: rows.length ? formatPrice(average) : "—" };
  }).filter((row) => row.value > 0);
  const overall = listings.length
    ? Math.round(listings.reduce((sum, row) => sum + row.priceCents, 0) / listings.length)
    : 0;

  return (
    <>
      <PageIntro
        eyebrow="Desk"
        title="Listing overview"
        lede="Counts by status, and the average list price for each property type currently on the register."
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-4">
        <div className={panelClass}><p className="text-sm text-muted">Listings</p><p className="font-display text-3xl">{formatNumber(listings.length)}</p></div>
        <div className={panelClass}><p className="text-sm text-muted">Average price</p><p className="font-display text-3xl">{listings.length ? formatPrice(overall) : "—"}</p></div>
        <div className={panelClass}><p className="text-sm text-muted">Draft copy</p><p className="font-display text-3xl">{pendingCopy}</p></div>
        <div className={panelClass}><p className="text-sm text-muted">Queued jobs</p><p className="font-display text-3xl">{pendingJobs}</p></div>
      </div>
      {can(user, "listings.read.all") ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={panelClass}>
            <h2 className="mb-4 font-display text-2xl">Listings by status</h2>
            <BarList rows={byStatus} label="Listings by status" />
          </section>
          <section className={panelClass}>
            <h2 className="mb-4 font-display text-2xl">Average price by type</h2>
            <BarList rows={byType} label="Average price by property type" />
          </section>
        </div>
      ) : (
        <p className="text-sm text-muted">Your role can open the desk. Listing charts require the full listing register.</p>
      )}
      <p className="mt-6 text-sm text-muted">{users} accounts on the desk.</p>
      {can(user, "export.listings") ? (
        <p className="mt-3">
          <Link className="text-brand" href="/api/listings/export">Download listings CSV</Link>
        </p>
      ) : null}
    </>
  );
}

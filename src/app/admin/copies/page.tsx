import Link from "next/link";
import { prisma } from "@/lib/db";
import { approveCopyAction } from "@/server/listing-actions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, StatusBadge, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function CopiesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("copy.approve");
  const query = await searchParams;
  const copies = await prisma.listingCopy.findMany({
    include: { listing: { include: { agent: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <PageIntro eyebrow="Copy" title="Descriptions" lede="Approve a draft so an active listing can show the wording. Editing the full text happens on the listing." />
      <Flash error={query.error} notice={query.notice} />
      <ul className="grid gap-4">
        {copies.length === 0 ? <li className="text-sm text-muted">No descriptions yet. Queue one from a listing.</li> : null}
        {copies.map((copy) => (
          <li key={copy.id} className={panelClass}>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge value={copy.status} />
              <StatusBadge value={copy.listing.status} />
            </div>
            <h2 className="mt-2 font-display text-2xl">{copy.headline}</h2>
            <p className="mt-1 text-sm text-muted">
              <Link className="text-brand" href={`/admin/listings/${copy.listingId}`}>{copy.listing.address}</Link>
              {" · "}{copy.listing.agent.name}
            </p>
            <p className="mt-3 line-clamp-3 text-sm">{copy.body}</p>
            {copy.status !== "approved" ? (
              <form action={approveCopyAction} className="mt-4">
                <input type="hidden" name="listingId" value={copy.listingId} />
                <input type="hidden" name="returnTo" value="/admin/copies" />
                <SubmitButton label="Approve" />
              </form>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

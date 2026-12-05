import { prisma } from "@/lib/db";
import { createListingAction } from "@/server/listing-actions";
import { requirePermission } from "@/server/session";
import { ListingForm } from "@/components/listing-form";
import { Flash, PageIntro, panelClass } from "@/components/ui";

export default async function AdminNewListingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission("listings.write");
  const query = await searchParams;
  const agents = await prisma.user.findMany({
    where: { active: true },
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageIntro eyebrow="Register" title="New listing" lede="Assign the file to an active account. The public site shows it only after the status is active." />
      <Flash error={query.error} />
      <div className={panelClass}>
        <ListingForm action={createListingAction} returnTo="/admin/listings/new" agents={agents} submitLabel="Create listing" />
      </div>
    </>
  );
}

import { redirect } from "next/navigation";
import { can } from "@/lib/permissions";
import { createListingAction } from "@/server/listing-actions";
import { requireUser } from "@/server/session";
import { ListingForm } from "@/components/listing-form";
import { Flash, PageIntro, panelClass } from "@/components/ui";

export default async function NewListingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireUser();
  if (!can(user, "listings.write.own") && !can(user, "listings.write")) redirect("/forbidden");
  const query = await searchParams;
  return (
    <>
      <PageIntro eyebrow="New listing" title="Record the facts" lede="Price is stored in cents. Baths accept halves, such as 2.5. Put one highlight on each line." />
      <Flash error={query.error} />
      <div className={panelClass}>
        <ListingForm action={createListingAction} returnTo="/my-listings/new" submitLabel="Create listing" />
      </div>
    </>
  );
}

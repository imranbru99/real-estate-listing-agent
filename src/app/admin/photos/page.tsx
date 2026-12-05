import Link from "next/link";
import { prisma } from "@/lib/db";
import { deletePhotoAction, updatePhotoAction } from "@/server/listing-actions";
import { requirePermission } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function PhotosPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("photos.manage");
  const query = await searchParams;
  const photos = await prisma.photo.findMany({
    include: { listing: true },
    orderBy: [{ listingId: "asc" }, { sortOrder: "asc" }],
  });
  return (
    <>
      <PageIntro eyebrow="Photos" title="Photo records" lede="Captions, rooms, and paths across every listing. Add a new row from the listing itself." />
      <Flash error={query.error} notice={query.notice} />
      <ul className="grid gap-4">
        {photos.map((photo) => (
          <li key={photo.id} className={panelClass}>
            <p className="text-sm">
              <Link className="text-brand" href={`/admin/listings/${photo.listingId}`}>{photo.listing.address}</Link>
            </p>
            <form action={updatePhotoAction} className="mt-3 grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={photo.id} />
              <input type="hidden" name="returnTo" value="/admin/photos" />
              <Field label="Room"><input className={inputClass} name="room" defaultValue={photo.room} required /></Field>
              <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" defaultValue={photo.sortOrder} /></Field>
              <Field label="Caption"><input className={inputClass} name="caption" defaultValue={photo.caption} required /></Field>
              <Field label="Path"><input className={inputClass} name="path" defaultValue={photo.path} required /></Field>
              <SubmitButton label="Save photo" variant="ghost" />
            </form>
            <form action={deletePhotoAction} className="mt-3">
              <input type="hidden" name="id" value={photo.id} />
              <input type="hidden" name="returnTo" value="/admin/photos" />
              <input type="hidden" name="confirm" value="yes" />
              <SubmitButton label="Delete photo" pendingLabel="Deleting…" variant="danger" />
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

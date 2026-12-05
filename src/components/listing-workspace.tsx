import Image from "next/image";
import Link from "next/link";
import { labelOf } from "@/lib/constants";
import { formatBaths, formatNumber, formatPrice, formatWhen, toDateTimeLocal } from "@/lib/format";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import {
  addOpenHouseAction,
  addPhotoAction,
  approveCopyAction,
  deleteListingAction,
  deleteOpenHouseAction,
  deletePhotoAction,
  enqueueCopyAction,
  saveCopyAction,
  updateListingAction,
  updatePhotoAction,
} from "@/server/listing-actions";
import { ListingForm } from "@/components/listing-form";
import { SubmitButton } from "@/components/submit-button";
import { ConfirmDelete, Field, StatusBadge, inputClass, panelClass } from "@/components/ui";

type PhotoRow = { id: string; room: string; caption: string; path: string; sortOrder: number };
type OpenRow = { id: string; start: Date; end: Date; note: string };
type CopyRow = { headline: string; body: string; status: string } | null;

export type WorkspaceListing = {
  id: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  priceCents: number;
  beds: number;
  baths: number;
  sqft: number;
  propertyType: string;
  status: string;
  neighborhood: string;
  highlights: string;
  agentId: string;
  agent: { name: string; email: string };
  copy: CopyRow;
  photos: PhotoRow[];
  openHouses: OpenRow[];
};

export function ListingWorkspace({
  listing,
  user,
  returnTo,
  agents,
  copywriterOn,
}: {
  listing: WorkspaceListing;
  user: SessionUser;
  returnTo: string;
  agents?: { id: string; name: string; email: string }[];
  copywriterOn: boolean;
}) {
  const owns = listing.agentId === user.id;
  const canEdit = (returnTo.startsWith("/admin") && can(user, "listings.write")) || (owns && can(user, "listings.write.own"));
  const canDelete =
    (returnTo.startsWith("/admin") && can(user, "listings.delete")) || (owns && can(user, "listings.delete.own"));
  const canPhotos = can(user, "photos.manage") && (owns || can(user, "listings.read.all") || can(user, "listings.write"));
  const canOpen = can(user, "openhouses.manage") && (owns || can(user, "listings.read.all") || can(user, "listings.write"));
  const canQueue = (owns && can(user, "copy.generate")) || can(user, "listings.write");
  const canApprove = can(user, "copy.approve");
  const canEditCopy = canApprove || can(user, "listings.write") || (owns && can(user, "listings.write.own"));

  return (
    <div className="grid gap-6">
      <section className={panelClass}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <StatusBadge value={listing.status} />
          <p className="text-sm text-muted">
            {formatPrice(listing.priceCents)} · {listing.beds} bd · {formatBaths(listing.baths)} ba · {formatNumber(listing.sqft)} sq ft
          </p>
          <p className="text-sm text-muted">Agent: {listing.agent.name}</p>
        </div>
        {canEdit ? (
          <ListingForm
            action={updateListingAction}
            listing={listing}
            recordId={listing.id}
            returnTo={returnTo}
            agents={agents}
            submitLabel="Save listing facts"
          />
        ) : (
          <p className="text-sm text-muted">You can read this listing. Editing is limited to the assigned agent or the desk.</p>
        )}
      </section>

      <section className={panelClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl">Description</h2>
          {listing.copy ? <StatusBadge value={listing.copy.status} /> : null}
        </div>
        <p className="mt-2 text-sm text-muted">
          The writer uses bedrooms, bathrooms, square feet, neighborhood, price, and the highlight lines. It does not invent rooms that are not on the record.
        </p>
        {canQueue ? (
          <form action={enqueueCopyAction} className="mt-4 flex flex-wrap items-center gap-3">
            <input type="hidden" name="listingId" value={listing.id} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <SubmitButton label="Queue description" pendingLabel="Queuing…" />
            {!copywriterOn ? <span className="text-sm text-warn">The copywriter flag is off, so the queue will refuse this listing.</span> : null}
          </form>
        ) : null}
        {listing.copy ? (
          <div className="mt-5">
            {canEditCopy ? (
              <form action={saveCopyAction} className="grid gap-3">
                <input type="hidden" name="listingId" value={listing.id} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <Field label="Headline">
                  <input className={inputClass} name="headline" required minLength={8} maxLength={140} defaultValue={listing.copy.headline} />
                </Field>
                <Field label="Body">
                  <textarea className={`${inputClass} min-h-48`} name="body" required minLength={40} maxLength={6000} defaultValue={listing.copy.body} />
                </Field>
                <SubmitButton label="Save wording" variant="ghost" />
              </form>
            ) : (
              <div>
                <h3 className="font-display text-xl">{listing.copy.headline}</h3>
                {listing.copy.body.split(/\n\n+/).map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="mt-3 text-sm leading-6">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
            {canApprove && listing.copy.status !== "approved" ? (
              <form action={approveCopyAction} className="mt-4">
                <input type="hidden" name="listingId" value={listing.id} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <SubmitButton label="Approve for the public page" />
              </form>
            ) : null}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">No description yet. Queue one, then run jobs from the desk or with npm run jobs.</p>
        )}
      </section>

      <section className={panelClass}>
        <h2 className="font-display text-2xl">Photos</h2>
        <p className="mt-2 text-sm text-muted">Each record stores a room, a caption, and a local path such as /media/maple-exterior.svg.</p>
        <ul className="mt-4 grid gap-4">
          {listing.photos.length === 0 ? <li className="text-sm text-muted">No photo records yet.</li> : null}
          {listing.photos.map((photo) => (
            <li key={photo.id} className="grid gap-3 rounded-xl border border-line p-3 md:grid-cols-[180px_1fr]">
              <Image src={photo.path} alt={photo.caption} width={360} height={225} className="h-auto w-full rounded-lg" unoptimized />
              {canPhotos ? (
                <form action={updatePhotoAction} className="grid gap-2">
                  <input type="hidden" name="id" value={photo.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <Field label="Room">
                    <input className={inputClass} name="room" defaultValue={photo.room} required />
                  </Field>
                  <Field label="Caption">
                    <input className={inputClass} name="caption" defaultValue={photo.caption} required />
                  </Field>
                  <Field label="Path">
                    <input className={inputClass} name="path" defaultValue={photo.path} required />
                  </Field>
                  <Field label="Sort order">
                    <input className={inputClass} name="sortOrder" type="number" min={0} max={999} defaultValue={photo.sortOrder} />
                  </Field>
                  <SubmitButton label="Update photo" pendingLabel="Updating…" variant="ghost" />
                </form>
              ) : (
                <div>
                  <p className="font-semibold">{photo.room}</p>
                  <p className="text-sm">{photo.caption}</p>
                  <p className="text-sm text-muted">{photo.path}</p>
                </div>
              )}
              {canPhotos ? (
                <form action={deletePhotoAction} className="md:col-start-2">
                  <input type="hidden" name="id" value={photo.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <input type="hidden" name="confirm" value="yes" />
                  <SubmitButton label="Remove photo" pendingLabel="Removing…" variant="danger" />
                </form>
              ) : null}
            </li>
          ))}
        </ul>
        {canPhotos ? (
          <form action={addPhotoAction} className="mt-5 grid gap-3 border-t border-line pt-4">
            <h3 className="font-semibold">Add a photo record</h3>
            <input type="hidden" name="listingId" value={listing.id} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Room">
                <input className={inputClass} name="room" required placeholder="Kitchen" />
              </Field>
              <Field label="Sort order">
                <input className={inputClass} name="sortOrder" type="number" min={0} max={999} defaultValue={listing.photos.length + 1} />
              </Field>
            </div>
            <Field label="Caption">
              <input className={inputClass} name="caption" required minLength={8} placeholder="South-facing kitchen with the oak island" />
            </Field>
            <Field label="Image path" hint="Use a file under /media or an https URL. Seeded art lives in /media.">
              <input className={inputClass} name="path" required placeholder="/media/maple-kitchen.svg" />
            </Field>
            <SubmitButton label="Add photo" />
          </form>
        ) : null}
      </section>

      <section className={panelClass}>
        <h2 className="font-display text-2xl">Open houses</h2>
        <ul className="mt-4 grid gap-3">
          {listing.openHouses.length === 0 ? <li className="text-sm text-muted">None scheduled.</li> : null}
          {listing.openHouses.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3 py-3 text-sm">
              <div>
                <p className="font-semibold">
                  {formatWhen(row.start)} – {formatWhen(row.end)} UTC
                </p>
                {row.note ? <p className="text-muted">{row.note}</p> : null}
              </div>
              {canOpen ? (
                <form action={deleteOpenHouseAction}>
                  <input type="hidden" name="id" value={row.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <input type="hidden" name="confirm" value="yes" />
                  <SubmitButton label="Remove" pendingLabel="Removing…" variant="ghost" />
                </form>
              ) : null}
            </li>
          ))}
        </ul>
        {canOpen ? (
          <form action={addOpenHouseAction} className="mt-5 grid gap-3 border-t border-line pt-4">
            <input type="hidden" name="listingId" value={listing.id} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Starts (UTC)">
                <input className={inputClass} type="datetime-local" name="start" required defaultValue={toDateTimeLocal(new Date())} />
              </Field>
              <Field label="Ends (UTC)">
                <input className={inputClass} type="datetime-local" name="end" required />
              </Field>
            </div>
            <Field label="Note">
              <input className={inputClass} name="note" maxLength={240} placeholder="Street parking on Maple Ridge" />
            </Field>
            <SubmitButton label="Add open house" />
          </form>
        ) : null}
      </section>

      {canDelete ? (
        <section className={panelClass}>
          <h2 className="font-display text-2xl">Delete listing</h2>
          <p className="mt-2 mb-4 text-sm text-muted">This removes the description, photo records, and open houses for this address.</p>
          <ConfirmDelete
            action={deleteListingAction}
            fields={{ id: listing.id, returnTo: returnTo.startsWith("/admin") ? "/admin/listings" : "/my-listings" }}
            label="Delete this listing"
            hint={`Delete ${listing.address} and its photo records.`}
          />
        </section>
      ) : null}

      {listing.status === "active" ? (
        <p className="text-sm">
          <Link className="text-brand" href={`/listings/${listing.id}`}>
            View the public page
          </Link>{" "}
          <span className="text-muted">({labelOf(listing.status)} listings are visible there when the description is approved).</span>
        </p>
      ) : null}
    </div>
  );
}

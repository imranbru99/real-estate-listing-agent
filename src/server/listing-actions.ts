"use server";

import { revalidatePath } from "next/cache";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueListingCopy } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { fail, ok } from "@/lib/redirects";
import { copywriterEnabled } from "@/lib/settings";
import {
  parseCopyInput,
  parseListingInput,
  parseOpenHouseInput,
  parsePhotoInput,
  safeReturn,
  textValue,
} from "@/lib/validators";
import { requireUser } from "@/server/session";

function destination(formData: FormData, fallback: string) {
  return safeReturn(textValue(formData.get("returnTo")), fallback);
}

function refresh(listingId: string) {
  revalidatePath("/listings");
  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/my-listings");
  revalidatePath(`/my-listings/${listingId}`);
  revalidatePath("/admin/listings");
  revalidatePath(`/admin/listings/${listingId}`);
  revalidatePath("/admin/copies");
  revalidatePath("/admin/photos");
  revalidatePath("/admin/open-houses");
}

async function loadListing(id: string) {
  if (!id) return null;
  return prisma.listing.findUnique({ where: { id }, include: { copy: true, agent: true } });
}

function canWrite(user: { id: string; permissions: string[] }, listing: { agentId: string }, desk: boolean) {
  if (desk && can(user, "listings.write")) return true;
  return listing.agentId === user.id && can(user, "listings.write.own");
}

function canTouchPhotos(user: { id: string; permissions: string[] }, listing: { agentId: string }) {
  if (!can(user, "photos.manage")) return false;
  if (can(user, "listings.write") || can(user, "listings.read.all")) return true;
  return listing.agentId === user.id;
}

function canTouchOpen(user: { id: string; permissions: string[] }, listing: { agentId: string }) {
  if (!can(user, "openhouses.manage")) return false;
  if (can(user, "listings.write") || can(user, "listings.read.all")) return true;
  return listing.agentId === user.id;
}

export async function createListingAction(formData: FormData) {
  const user = await requireUser();
  const returnTo = destination(formData, "/my-listings/new");
  const desk = returnTo.startsWith("/admin");
  if (desk) {
    if (!can(user, "listings.write")) fail(returnTo, "forbidden");
  } else if (!can(user, "listings.write.own")) {
    fail(returnTo, "forbidden");
  }

  const parsed = parseListingInput(formData);
  if (!parsed.ok) fail(returnTo, parsed.error);
  const agentId = desk ? textValue(formData.get("agentId")) : user.id;
  const agent = agentId ? await prisma.user.findUnique({ where: { id: agentId } }) : null;
  if (!agent || !agent.active) fail(returnTo, "agent");

  const listing = await prisma.listing.create({ data: { ...parsed.data, agentId: agent.id } });
  await audit(user.id, "listing.create", "Listing", listing.id, `${listing.address}, ${listing.city}`);
  refresh(listing.id);
  const base = desk ? "/admin/listings" : "/my-listings";
  ok(`${base}/${listing.id}`, "created");
}

export async function updateListingAction(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("id"));
  const returnTo = destination(formData, `/my-listings/${id}`);
  const desk = returnTo.startsWith("/admin");
  const listing = await loadListing(id);
  if (!listing) fail(returnTo, "missing");
  if (!canWrite(user, listing, desk)) fail(returnTo, "forbidden");

  const parsed = parseListingInput(formData);
  if (!parsed.ok) fail(returnTo, parsed.error);

  let agentId = listing.agentId;
  if (desk && can(user, "listings.write")) {
    const nextAgent = textValue(formData.get("agentId"));
    if (nextAgent) {
      const agent = await prisma.user.findUnique({ where: { id: nextAgent } });
      if (!agent || !agent.active) fail(returnTo, "agent");
      agentId = agent.id;
    }
  }

  await prisma.listing.update({ where: { id: listing.id }, data: { ...parsed.data, agentId } });
  await audit(user.id, "listing.update", "Listing", listing.id, `${parsed.data.address} saved as ${parsed.data.status}.`);
  refresh(listing.id);
  ok(returnTo, "saved");
}

export async function deleteListingAction(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("id"));
  const returnTo = destination(formData, "/my-listings");
  const desk = returnTo.startsWith("/admin");
  if (textValue(formData.get("confirm")) !== "yes") fail(returnTo, "confirm");
  const listing = await loadListing(id);
  if (!listing) fail(returnTo, "missing");
  const allowed =
    (desk && can(user, "listings.delete")) ||
    (listing.agentId === user.id && can(user, "listings.delete.own"));
  if (!allowed) fail(returnTo, "forbidden");
  await prisma.listing.delete({ where: { id: listing.id } });
  await audit(user.id, "listing.delete", "Listing", listing.id, `${listing.address} removed.`);
  refresh(listing.id);
  ok(desk ? "/admin/listings" : "/my-listings", "deleted");
}

export async function enqueueCopyAction(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("listingId"));
  const returnTo = destination(formData, `/my-listings/${id}`);
  const listing = await loadListing(id);
  if (!listing) fail(returnTo, "missing");
  const allowed =
    (listing.agentId === user.id && can(user, "copy.generate")) || can(user, "listings.write");
  if (!allowed) fail(returnTo, "forbidden");
  if (!(await copywriterEnabled())) fail(returnTo, "copywriter-off");

  const existing = await prisma.job.findFirst({
    where: { type: "LISTING_COPY", status: "pending", listingId: listing.id },
  });
  if (!existing) {
    await enqueueListingCopy(listing.id, user.id);
    await audit(user.id, "listing.copy_enqueue", "Listing", listing.id, `Queued a description for ${listing.address}.`);
  }
  ok(returnTo, "copy-queued");
}

export async function saveCopyAction(formData: FormData) {
  const user = await requireUser();
  const listingId = textValue(formData.get("listingId"));
  const returnTo = destination(formData, `/my-listings/${listingId}`);
  const listing = await loadListing(listingId);
  if (!listing || !listing.copy) fail(returnTo, "missing");
  const owns = listing.agentId === user.id && can(user, "listings.write.own");
  const deskEditor = can(user, "copy.approve") || can(user, "listings.write");
  if (!owns && !deskEditor) fail(returnTo, "forbidden");

  const parsed = parseCopyInput(formData);
  if (!parsed.ok) fail(returnTo, parsed.error);
  const status = deskEditor ? listing.copy.status : "draft";
  await prisma.listingCopy.update({
    where: { id: listing.copy.id },
    data: { headline: parsed.data.headline, body: parsed.data.body, status },
  });
  await audit(user.id, "listing.copy_edit", "ListingCopy", listing.copy.id, `Edited copy for ${listing.address}.`);
  refresh(listing.id);
  ok(returnTo, "copy-saved");
}

export async function approveCopyAction(formData: FormData) {
  const user = await requireUser();
  const listingId = textValue(formData.get("listingId"));
  const returnTo = destination(formData, `/admin/listings/${listingId}`);
  if (!can(user, "copy.approve")) fail(returnTo, "forbidden");
  const listing = await loadListing(listingId);
  if (!listing || !listing.copy) fail(returnTo, "missing");
  await prisma.listingCopy.update({ where: { id: listing.copy.id }, data: { status: "approved" } });
  await audit(user.id, "listing.copy_approve", "ListingCopy", listing.copy.id, `Approved copy for ${listing.address}.`);
  if (listing.agent.notifyOnCopy) {
    await prisma.notification.create({
      data: {
        userId: listing.agentId,
        listingId: listing.id,
        title: `Copy approved for ${listing.address}`,
        body: listing.status === "active"
          ? "The public listing can now show the approved description."
          : "The description is approved. It appears on the public page once the listing status is active.",
      },
    });
  }
  refresh(listing.id);
  ok(returnTo, "copy-approved");
}

export async function addPhotoAction(formData: FormData) {
  const user = await requireUser();
  const listingId = textValue(formData.get("listingId"));
  const returnTo = destination(formData, `/my-listings/${listingId}`);
  const listing = await loadListing(listingId);
  if (!listing) fail(returnTo, "missing");
  if (!canTouchPhotos(user, listing)) fail(returnTo, "forbidden");
  const parsed = parsePhotoInput(formData);
  if (!parsed.ok) fail(returnTo, parsed.error);
  const count = await prisma.photo.count({ where: { listingId: listing.id } });
  if (count >= 24) fail(returnTo, "photo-limit");
  const photo = await prisma.photo.create({ data: { listingId: listing.id, ...parsed.data } });
  await audit(user.id, "photo.create", "Photo", photo.id, `${parsed.data.room} on ${listing.address}.`);
  refresh(listing.id);
  ok(returnTo, "photo-added");
}

export async function updatePhotoAction(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("id"));
  const returnTo = destination(formData, "/admin/photos");
  const photo = await prisma.photo.findUnique({ where: { id }, include: { listing: true } });
  if (!photo) fail(returnTo, "missing");
  if (!canTouchPhotos(user, photo.listing)) fail(returnTo, "forbidden");
  const parsed = parsePhotoInput(formData);
  if (!parsed.ok) fail(returnTo, parsed.error);
  await prisma.photo.update({ where: { id: photo.id }, data: parsed.data });
  await audit(user.id, "photo.update", "Photo", photo.id, `${parsed.data.room} caption updated.`);
  refresh(photo.listingId);
  ok(returnTo, "photo-saved");
}

export async function deletePhotoAction(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("id"));
  const returnTo = destination(formData, "/admin/photos");
  if (textValue(formData.get("confirm")) !== "yes") fail(returnTo, "confirm");
  const photo = await prisma.photo.findUnique({ where: { id }, include: { listing: true } });
  if (!photo) fail(returnTo, "missing");
  if (!canTouchPhotos(user, photo.listing)) fail(returnTo, "forbidden");
  await prisma.photo.delete({ where: { id: photo.id } });
  await audit(user.id, "photo.delete", "Photo", photo.id, `${photo.room} removed from ${photo.listing.address}.`);
  refresh(photo.listingId);
  ok(returnTo, "photo-removed");
}

export async function addOpenHouseAction(formData: FormData) {
  const user = await requireUser();
  const listingId = textValue(formData.get("listingId"));
  const returnTo = destination(formData, `/my-listings/${listingId}`);
  const listing = await loadListing(listingId);
  if (!listing) fail(returnTo, "missing");
  if (!canTouchOpen(user, listing)) fail(returnTo, "forbidden");
  const parsed = parseOpenHouseInput(formData);
  if (!parsed.ok) fail(returnTo, parsed.error);
  const count = await prisma.openHouse.count({ where: { listingId: listing.id } });
  if (count >= 20) fail(returnTo, "open-limit");
  const row = await prisma.openHouse.create({ data: { listingId: listing.id, ...parsed.data } });
  await audit(user.id, "openhouse.create", "OpenHouse", row.id, `Open house added for ${listing.address}.`);
  refresh(listing.id);
  ok(returnTo, "open-added");
}

export async function deleteOpenHouseAction(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("id"));
  const returnTo = destination(formData, "/admin/open-houses");
  if (textValue(formData.get("confirm")) !== "yes") fail(returnTo, "confirm");
  const row = await prisma.openHouse.findUnique({ where: { id }, include: { listing: true } });
  if (!row) fail(returnTo, "missing");
  if (!canTouchOpen(user, row.listing)) fail(returnTo, "forbidden");
  await prisma.openHouse.delete({ where: { id: row.id } });
  await audit(user.id, "openhouse.delete", "OpenHouse", row.id, `Open house removed from ${row.listing.address}.`);
  refresh(row.listingId);
  ok(returnTo, "open-removed");
}

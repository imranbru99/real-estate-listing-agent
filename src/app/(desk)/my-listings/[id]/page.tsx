import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { copywriterEnabled } from "@/lib/settings";
import { ListingWorkspace } from "@/components/listing-workspace";
import { Flash, PageIntro } from "@/components/ui";
import { requireUser } from "@/server/session";

export default async function MyListingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const listing = await prisma.listing.findFirst({
    where: { id, agentId: user.id },
    include: {
      agent: { select: { name: true, email: true } },
      copy: true,
      photos: { orderBy: { sortOrder: "asc" } },
      openHouses: { orderBy: { start: "asc" } },
    },
  });
  if (!listing) notFound();
  const copywriterOn = await copywriterEnabled();
  return (
    <>
      <PageIntro eyebrow={listing.city} title={listing.address} lede={`${listing.neighborhood} · ${listing.propertyType}`} />
      <Flash error={query.error} notice={query.notice} />
      <ListingWorkspace listing={listing} user={user} returnTo={`/my-listings/${listing.id}`} copywriterOn={copywriterOn} />
    </>
  );
}

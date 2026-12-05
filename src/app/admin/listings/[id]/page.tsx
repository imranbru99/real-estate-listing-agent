import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { copywriterEnabled } from "@/lib/settings";
import { ListingWorkspace } from "@/components/listing-workspace";
import { Flash, PageIntro } from "@/components/ui";
import { requirePermission } from "@/server/session";

export default async function AdminListingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const user = await requirePermission("listings.read.all");
  const { id } = await params;
  const query = await searchParams;
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      agent: { select: { name: true, email: true } },
      copy: true,
      photos: { orderBy: { sortOrder: "asc" } },
      openHouses: { orderBy: { start: "asc" } },
    },
  });
  if (!listing) notFound();
  const agents = can(user, "listings.write")
    ? await prisma.user.findMany({ where: { active: true }, select: { id: true, name: true, email: true }, orderBy: { name: "asc" } })
    : undefined;
  const copywriterOn = await copywriterEnabled();
  return (
    <>
      <PageIntro eyebrow={listing.city} title={listing.address} lede={`${listing.neighborhood} · assigned to ${listing.agent.name}`} />
      <Flash error={query.error} notice={query.notice} />
      <ListingWorkspace
        listing={listing}
        user={user}
        returnTo={`/admin/listings/${listing.id}`}
        agents={agents}
        copywriterOn={copywriterOn}
      />
    </>
  );
}

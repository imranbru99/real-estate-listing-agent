import { prisma } from "@/lib/db";
import { writeListingCopy } from "@/lib/copywriter";
import { copywriterEnabled } from "@/lib/settings";

export async function applyListingCopy(listingId: string, actorId: string | null) {
  if (!(await copywriterEnabled())) {
    throw new Error("The copywriter is turned off in settings.");
  }
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) throw new Error("Listing was not found.");

  const written = writeListingCopy({
    address: listing.address,
    city: listing.city,
    state: listing.state,
    priceCents: listing.priceCents,
    beds: listing.beds,
    baths: listing.baths,
    sqft: listing.sqft,
    propertyType: listing.propertyType,
    neighborhood: listing.neighborhood,
    highlights: listing.highlights,
  });

  await prisma.listingCopy.upsert({
    where: { listingId: listing.id },
    create: {
      listingId: listing.id,
      headline: written.headline,
      body: written.body,
      status: "draft",
    },
    update: {
      headline: written.headline,
      body: written.body,
      status: "draft",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId,
      action: "listing.copy_drafted",
      entity: "Listing",
      entityId: listing.id,
      detail: `Drafted “${written.headline}” for ${listing.address}.`,
    },
  });

  const agent = await prisma.user.findUnique({ where: { id: listing.agentId } });
  if (agent?.notifyOnCopy) {
    await prisma.notification.create({
      data: {
        userId: agent.id,
        listingId: listing.id,
        title: `Draft ready for ${listing.address}`,
        body: `A description was drafted from the beds, baths, area, neighborhood, and highlights. A broker still needs to approve it before the public listing shows the wording.`,
      },
    });
  }

  return `Drafted copy for ${listing.address}: ${written.headline}`;
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "LISTING_COPY") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  let listingId = "";
  try {
    const parsed = JSON.parse(payload) as { listingId?: string };
    listingId = parsed.listingId ?? "";
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!listingId) throw new Error("Job payload is missing listingId.");
  return applyListingCopy(listingId, actorId);
}

export async function enqueueListingCopy(listingId: string, createdById: string) {
  return prisma.job.create({
    data: {
      type: "LISTING_COPY",
      payload: JSON.stringify({ listingId }),
      status: "pending",
      runAt: new Date(),
      listingId,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}

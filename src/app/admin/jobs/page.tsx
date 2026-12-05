import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { runJobsAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, StatusBadge, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  const user = await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({
    include: { listing: true, createdBy: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <>
      <PageIntro
        eyebrow="Queue"
        title="Jobs"
        lede="LISTING_COPY jobs draft a description from the listing facts. Run them here or with npm run jobs."
      />
      <Flash error={query.error} notice={query.notice} processed={query.processed} completed={query.completed} failed={query.failed} />
      {can(user, "jobs.process") ? (
        <form action={runJobsAction} className="mb-4">
          <SubmitButton label="Run due jobs" pendingLabel="Running…" />
        </form>
      ) : null}
      <ul className="grid gap-3">
        {jobs.length === 0 ? <li className="text-sm text-muted">The queue is empty.</li> : null}
        {jobs.map((job) => (
          <li key={job.id} className={panelClass}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{job.type}</span>
              <StatusBadge value={job.status} />
            </div>
            <p className="mt-1 text-sm text-muted">
              {formatWhen(job.createdAt)} UTC
              {job.listing ? ` · ${job.listing.address}` : ""}
              {job.createdBy ? ` · queued by ${job.createdBy.name}` : ""}
              {` · attempts ${job.attempts}`}
            </p>
            {job.result ? <p className="mt-2 text-sm">{job.result}</p> : null}
            {job.lastError ? <p className="mt-2 text-sm text-bad">{job.lastError}</p> : null}
          </li>
        ))}
      </ul>
    </>
  );
}

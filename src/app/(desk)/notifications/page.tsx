import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markOwnNotificationsReadAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { Flash, PageIntro, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const rows = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <>
      <PageIntro eyebrow="Alerts" title="Notifications" lede="Drafts and approvals land here when your preference is on." />
      <Flash notice={query.notice} />
      {rows.some((row) => !row.read) ? (
        <form action={markOwnNotificationsReadAction} className="mb-4">
          <SubmitButton label="Mark all read" variant="ghost" />
        </form>
      ) : null}
      <ul className="grid gap-3">
        {rows.length === 0 ? <li className="text-sm text-muted">No notifications yet.</li> : null}
        {rows.map((row) => (
          <li key={row.id} className={panelClass}>
            <p className="text-sm text-muted">{formatWhen(row.createdAt)} UTC {row.read ? "" : "· Unread"}</p>
            <h2 className="font-semibold">{row.title}</h2>
            <p className="mt-1 text-sm">{row.body}</p>
            {row.listingId ? (
              <Link className="mt-2 inline-block text-sm text-brand" href={`/my-listings/${row.listingId}`}>Open listing</Link>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

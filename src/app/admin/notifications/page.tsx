import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotificationsReadAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  await requirePermission("notifications.read");
  const query = await searchParams;
  const rows = await prisma.notification.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <PageIntro eyebrow="Alerts" title="All notifications" />
      <Flash notice={query.notice} />
      <form action={markAllNotificationsReadAction} className="mb-4">
        <SubmitButton label="Mark all read" variant="ghost" />
      </form>
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className={panelClass}>
            <p className="text-sm text-muted">{formatWhen(row.createdAt)} UTC · {row.user.email} {row.read ? "" : "· Unread"}</p>
            <h2 className="font-semibold">{row.title}</h2>
            <p className="text-sm">{row.body}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

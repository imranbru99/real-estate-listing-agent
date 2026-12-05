import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteMessageAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro eyebrow="Inbox" title="Contact messages" lede="Notes sent from the public contact form." />
      <Flash error={query.error} notice={query.notice} />
      <ul className="grid gap-3">
        {messages.length === 0 ? <li className="text-sm text-muted">No messages yet.</li> : null}
        {messages.map((message) => (
          <li key={message.id} className={panelClass}>
            <p className="text-sm text-muted">{formatWhen(message.createdAt)} UTC · {message.name} · {message.email}</p>
            <h2 className="font-semibold">{message.subject}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm">{message.message}</p>
            <form action={deleteMessageAction} className="mt-3">
              <input type="hidden" name="id" value={message.id} />
              <input type="hidden" name="confirm" value="yes" />
              <SubmitButton label="Delete message" pendingLabel="Deleting…" variant="danger" />
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

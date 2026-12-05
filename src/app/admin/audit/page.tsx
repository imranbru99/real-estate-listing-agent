import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";
import { PageIntro, panelClass } from "@/components/ui";

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <>
      <PageIntro eyebrow="Trail" title="Audit log" lede="Sign-ins, listing edits, copy approval, role changes, and settings." />
      <ul className="grid gap-2">
        {rows.map((row) => (
          <li key={row.id} className={`${panelClass} py-3`}>
            <p className="text-sm text-muted">{formatWhen(row.createdAt)} UTC · {row.actor?.email ?? "system"} · {row.action}</p>
            <p className="text-sm">{row.detail}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

import Link from "next/link";
import { prisma } from "@/lib/db";
import { createRoleAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function RolesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("roles.write");
  const query = await searchParams;
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageIntro eyebrow="Access" title="Roles" lede="Permissions are stored on the role and checked on every desk action. The broker role is seeded without user deletion or role editing." />
      <Flash error={query.error} notice={query.notice} />
      <ul className="grid gap-3">
        {roles.map((role) => (
          <li key={role.id} className={panelClass}>
            <h2 className="font-display text-2xl">
              <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
            </h2>
            <p className="text-sm text-muted">{role.description}</p>
            <p className="mt-1 text-sm">{role._count.permissions} permissions · {role._count.users} people</p>
          </li>
        ))}
      </ul>
      <form action={createRoleAction} className={`${panelClass} mt-6 grid max-w-xl gap-3`}>
        <h2 className="font-display text-2xl">New role</h2>
        <Field label="Name" hint="Letters, numbers, underscores. Example: COORDINATOR.">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Description">
          <input className={inputClass} name="description" required minLength={8} />
        </Field>
        <SubmitButton label="Create role" />
      </form>
    </>
  );
}

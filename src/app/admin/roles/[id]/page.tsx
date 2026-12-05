import { notFound } from "next/navigation";
import { PERMISSIONS } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { deleteRoleAction, updateRoleAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { ConfirmDelete, Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

const SYSTEM = new Set(["ADMIN", "STAFF", "USER"]);

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("roles.write");
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } }, users: true },
  });
  if (!role) notFound();
  const selected = new Set(role.permissions.map((row) => row.permission.key));
  return (
    <>
      <PageIntro eyebrow="Role" title={role.name} lede={role.description} />
      <Flash error={query.error} notice={query.notice} />
      <form action={updateRoleAction} className={`${panelClass} grid gap-4`}>
        <input type="hidden" name="id" value={role.id} />
        <Field label="Description">
          <input className={inputClass} name="description" defaultValue={role.description} required minLength={8} />
        </Field>
        <fieldset className="grid gap-2">
          <legend className="font-semibold">Permissions</legend>
          {PERMISSIONS.map((permission) => (
            <label key={permission.key} className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="permissions" value={permission.key} defaultChecked={selected.has(permission.key)} />
              <span>
                <span className="font-semibold">{permission.name}</span>
                <span className="block text-muted">{permission.description}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <SubmitButton label="Save role" />
      </form>
      {!SYSTEM.has(role.name) ? (
        <section className={`${panelClass} mt-6`}>
          <ConfirmDelete
            action={deleteRoleAction}
            fields={{ id: role.id }}
            label="Delete role"
            hint="Delete this role. It must have no assigned people."
          />
        </section>
      ) : null}
    </>
  );
}

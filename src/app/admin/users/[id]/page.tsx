import { notFound } from "next/navigation";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { deleteUserAction, updateUserAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { SubmitButton } from "@/components/submit-button";
import { ConfirmDelete, Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const canWrite = can(actor, "users.write") && (can(actor, "roles.write") || user.role.name === "USER");
  return (
    <>
      <PageIntro eyebrow={labelOf(user.role.name)} title={user.name} lede={user.email} />
      <Flash error={query.error} notice={query.notice} />
      {canWrite ? (
        <form action={updateUserAction} className={`${panelClass} grid max-w-xl gap-4`}>
          <input type="hidden" name="id" value={user.id} />
          <Field label="Name"><input className={inputClass} name="name" defaultValue={user.name} required /></Field>
          <Field label="Email"><input className={inputClass} name="email" type="email" defaultValue={user.email} required /></Field>
          <Field label="Phone"><input className={inputClass} name="phone" defaultValue={user.phone} /></Field>
          <Field label="Brokerage"><input className={inputClass} name="brokerage" defaultValue={user.brokerage} /></Field>
          <Field label="New password" hint="Leave blank to keep the current password.">
            <input className={inputClass} name="password" type="password" autoComplete="new-password" />
          </Field>
          {can(actor, "roles.write") ? (
            <Field label="Role">
              <select className={inputClass} name="role" defaultValue={user.role.name}>
                {roles.map((role) => (
                  <option key={role.id} value={role.name}>{labelOf(role.name)}</option>
                ))}
              </select>
            </Field>
          ) : (
            <p className="text-sm text-muted">Role stays {labelOf(user.role.name)}. Brokers do not edit roles.</p>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" value="yes" defaultChecked={user.active} />
            Active account
          </label>
          <SubmitButton label="Save user" />
        </form>
      ) : (
        <p className={panelClass}>This account is read-only for your role.</p>
      )}
      {can(actor, "users.delete") && actor.id !== user.id ? (
        <section className={`${panelClass} mt-6 max-w-xl`}>
          <h2 className="mb-3 font-display text-2xl">Delete account</h2>
          <ConfirmDelete
            action={deleteUserAction}
            fields={{ id: user.id }}
            label="Delete user"
            hint="Delete this account. Listings must be reassigned first."
          />
        </section>
      ) : null}
    </>
  );
}

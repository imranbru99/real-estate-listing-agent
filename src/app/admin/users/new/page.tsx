import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { createUserAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const actor = await requirePermission("users.write");
  const query = await searchParams;
  const roles = can(actor, "roles.write")
    ? await prisma.role.findMany({ orderBy: { name: "asc" } })
    : await prisma.role.findMany({ where: { name: "USER" } });
  return (
    <>
      <PageIntro eyebrow="Directory" title="New user" lede="Brokers can create agent accounts. Admins can assign any role." />
      <Flash error={query.error} />
      <form action={createUserAction} className={`${panelClass} grid max-w-xl gap-4`}>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Email"><input className={inputClass} name="email" type="email" required /></Field>
        <Field label="Password"><input className={inputClass} name="password" type="password" required minLength={8} /></Field>
        <Field label="Phone"><input className={inputClass} name="phone" /></Field>
        <Field label="Brokerage"><input className={inputClass} name="brokerage" /></Field>
        <Field label="Role">
          <select className={inputClass} name="role" defaultValue="USER">
            {roles.map((role) => (
              <option key={role.id} value={role.name}>{labelOf(role.name)}</option>
            ))}
          </select>
        </Field>
        <SubmitButton label="Create user" />
      </form>
    </>
  );
}

import { prisma } from "@/lib/db";
import { deletePlanAction, savePlanAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function PricingAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro eyebrow="Site" title="Pricing plans" lede="One feature per line. The public pricing page reads this table." />
      <Flash error={query.error} notice={query.notice} />
      <form action={savePlanAction} className={`${panelClass} mb-6 grid gap-3`}>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Price"><input className={inputClass} name="price" required placeholder="$29" /></Field>
        <Field label="Period"><input className={inputClass} name="period" required defaultValue="per month" /></Field>
        <Field label="Description"><input className={inputClass} name="description" required /></Field>
        <Field label="Features"><textarea className={`${inputClass} min-h-24`} name="features" required /></Field>
        <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" defaultValue={plans.length + 1} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="highlighted" value="yes" /> Highlighted</label>
        <SubmitButton label="Add plan" />
      </form>
      <ul className="grid gap-4">
        {plans.map((plan) => (
          <li key={plan.id} className={panelClass}>
            <form action={savePlanAction} className="grid gap-3">
              <input type="hidden" name="id" value={plan.id} />
              <Field label="Name"><input className={inputClass} name="name" defaultValue={plan.name} required /></Field>
              <Field label="Price"><input className={inputClass} name="price" defaultValue={plan.price} required /></Field>
              <Field label="Period"><input className={inputClass} name="period" defaultValue={plan.period} required /></Field>
              <Field label="Description"><input className={inputClass} name="description" defaultValue={plan.description} required /></Field>
              <Field label="Features"><textarea className={`${inputClass} min-h-24`} name="features" defaultValue={plan.features} required /></Field>
              <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" defaultValue={plan.sortOrder} /></Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="highlighted" value="yes" defaultChecked={plan.highlighted} /> Highlighted
              </label>
              <SubmitButton label="Save plan" variant="ghost" />
            </form>
            <form action={deletePlanAction} className="mt-3">
              <input type="hidden" name="id" value={plan.id} />
              <input type="hidden" name="confirm" value="yes" />
              <SubmitButton label="Delete plan" pendingLabel="Deleting…" variant="danger" />
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

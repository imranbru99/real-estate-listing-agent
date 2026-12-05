import { prisma } from "@/lib/db";
import { deleteTestimonialAction, saveTestimonialAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro eyebrow="Site" title="Testimonials" />
      <Flash error={query.error} notice={query.notice} />
      <form action={saveTestimonialAction} className={`${panelClass} mb-6 grid gap-3`}>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Role"><input className={inputClass} name="role" required /></Field>
        <Field label="Quote"><textarea className={`${inputClass} min-h-24`} name="quote" required /></Field>
        <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" defaultValue={rows.length + 1} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" value="yes" defaultChecked /> Published</label>
        <SubmitButton label="Add testimonial" />
      </form>
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li key={row.id} className={panelClass}>
            <form action={saveTestimonialAction} className="grid gap-3">
              <input type="hidden" name="id" value={row.id} />
              <Field label="Name"><input className={inputClass} name="name" defaultValue={row.name} required /></Field>
              <Field label="Role"><input className={inputClass} name="role" defaultValue={row.role} required /></Field>
              <Field label="Quote"><textarea className={`${inputClass} min-h-24`} name="quote" defaultValue={row.quote} required /></Field>
              <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" defaultValue={row.sortOrder} /></Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="published" value="yes" defaultChecked={row.published} /> Published
              </label>
              <SubmitButton label="Save" variant="ghost" />
            </form>
            <form action={deleteTestimonialAction} className="mt-3">
              <input type="hidden" name="id" value={row.id} />
              <input type="hidden" name="confirm" value="yes" />
              <SubmitButton label="Delete" pendingLabel="Deleting…" variant="danger" />
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

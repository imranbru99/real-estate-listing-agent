import { prisma } from "@/lib/db";
import { deleteMediaAction, saveMediaAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("media.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro eyebrow="Library" title="Media assets" lede="Paths the desk can reuse on photo records. Files themselves live in public/media." />
      <Flash error={query.error} notice={query.notice} />
      <form action={saveMediaAction} className={`${panelClass} mb-6 grid gap-3 md:grid-cols-2`}>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Path"><input className={inputClass} name="path" required placeholder="/media/maple-exterior.svg" /></Field>
        <Field label="MIME"><input className={inputClass} name="mime" defaultValue="image/svg+xml" /></Field>
        <Field label="Note"><input className={inputClass} name="note" /></Field>
        <SubmitButton label="Add asset" />
      </form>
      <ul className="grid gap-3">
        {assets.map((asset) => (
          <li key={asset.id} className={panelClass}>
            <form action={saveMediaAction} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={asset.id} />
              <Field label="Name"><input className={inputClass} name="name" defaultValue={asset.name} required /></Field>
              <Field label="Path"><input className={inputClass} name="path" defaultValue={asset.path} required /></Field>
              <Field label="MIME"><input className={inputClass} name="mime" defaultValue={asset.mime} /></Field>
              <Field label="Note"><input className={inputClass} name="note" defaultValue={asset.note} /></Field>
              <SubmitButton label="Save asset" variant="ghost" />
            </form>
            <form action={deleteMediaAction} className="mt-3">
              <input type="hidden" name="id" value={asset.id} />
              <input type="hidden" name="confirm" value="yes" />
              <SubmitButton label="Delete asset" pendingLabel="Deleting…" variant="danger" />
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

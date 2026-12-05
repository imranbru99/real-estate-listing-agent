import { saveBlogAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function NewBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission("blog.write");
  const query = await searchParams;
  return (
    <>
      <PageIntro eyebrow="Journal" title="New post" />
      <Flash error={query.error} />
      <form action={saveBlogAction} className={`${panelClass} grid gap-4`}>
        <Field label="Title"><input className={inputClass} name="title" required /></Field>
        <Field label="Slug" hint="Leave blank to build one from the title."><input className={inputClass} name="slug" /></Field>
        <Field label="Author"><input className={inputClass} name="authorName" required defaultValue="Cedarline desk" /></Field>
        <Field label="Excerpt"><textarea className={`${inputClass} min-h-20`} name="excerpt" required /></Field>
        <Field label="Body" hint="Separate paragraphs with a blank line.">
          <textarea className={`${inputClass} min-h-64`} name="content" required />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" value="yes" />
          Published
        </label>
        <SubmitButton label="Create post" />
      </form>
    </>
  );
}

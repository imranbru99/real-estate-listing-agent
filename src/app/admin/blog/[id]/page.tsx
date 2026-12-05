import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { deleteBlogAction, saveBlogAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { ConfirmDelete, Flash, Field, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default async function EditBlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageIntro eyebrow="Journal" title={post.title} />
      <Flash error={query.error} notice={query.notice} />
      <form action={saveBlogAction} className={`${panelClass} grid gap-4`}>
        <input type="hidden" name="id" value={post.id} />
        <Field label="Title"><input className={inputClass} name="title" defaultValue={post.title} required /></Field>
        <Field label="Slug"><input className={inputClass} name="slug" defaultValue={post.slug} required /></Field>
        <Field label="Author"><input className={inputClass} name="authorName" defaultValue={post.authorName} required /></Field>
        <Field label="Excerpt"><textarea className={`${inputClass} min-h-20`} name="excerpt" defaultValue={post.excerpt} required /></Field>
        <Field label="Body"><textarea className={`${inputClass} min-h-64`} name="content" defaultValue={post.content} required /></Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" value="yes" defaultChecked={post.published} />
          Published
        </label>
        <SubmitButton label="Save post" />
      </form>
      <section className={`${panelClass} mt-6`}>
        <ConfirmDelete action={deleteBlogAction} fields={{ id: post.id }} label="Delete post" hint="Remove this post from the journal." />
      </section>
    </>
  );
}

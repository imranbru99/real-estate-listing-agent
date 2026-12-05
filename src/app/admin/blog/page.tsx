import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, btnPrimary, panelClass } from "@/components/ui";

export default async function BlogAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageIntro eyebrow="Journal" title="Posts" lede="Published posts appear on the public journal. Drafts stay here." />
      <Flash error={query.error} notice={query.notice} />
      <Link className={btnPrimary} href="/admin/blog/new">New post</Link>
      <ul className="mt-6 grid gap-3">
        {posts.map((post) => (
          <li key={post.id} className={panelClass}>
            <p className="text-sm text-muted">{post.published ? "Published" : "Draft"} · {formatDay(post.publishedAt)}</p>
            <h2 className="font-display text-2xl">
              <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
            </h2>
          </li>
        ))}
      </ul>
    </>
  );
}

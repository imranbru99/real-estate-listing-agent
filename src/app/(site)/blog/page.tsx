import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { PublicSection, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on writing listing copy from property facts and captioning rooms so buyers know what they are seeing.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <PublicSection>
      <h1 className="font-display text-5xl">Journal</h1>
      <p className="mt-3 max-w-2xl text-muted">Two practical notes from the listing desk: how descriptions stay tied to the facts, and how photo captions should name the room.</p>
      <div className="mt-8 grid gap-4">
        {posts.map((post) => (
          <article key={post.id} className={panelClass}>
            <p className="text-sm text-muted">{formatDay(post.publishedAt)} · {post.authorName}</p>
            <h2 className="mt-1 font-display text-3xl">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-2 text-sm leading-6">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </PublicSection>
  );
}

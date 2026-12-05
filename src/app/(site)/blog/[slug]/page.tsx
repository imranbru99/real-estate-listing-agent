import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { JsonLd } from "@/components/json-ld";
import { PublicSection } from "@/components/ui";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  const base = process.env.APP_URL || "http://localhost:3000";
  return (
    <PublicSection>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          datePublished: post.publishedAt.toISOString(),
          dateModified: post.updatedAt.toISOString(),
          author: { "@type": "Person", name: post.authorName },
          description: post.excerpt,
          url: `${base}/blog/${post.slug}`,
        }}
      />
      <p className="text-sm text-muted">{formatDay(post.publishedAt)} · {post.authorName}</p>
      <h1 className="mt-2 max-w-3xl font-display text-5xl">{post.title}</h1>
      <p className="mt-4 max-w-3xl text-lg text-muted">{post.excerpt}</p>
      <div className="mt-8 max-w-3xl">
        {post.content.split(/\n\n+/).map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="mt-4 text-base leading-7">{paragraph}</p>
        ))}
      </div>
    </PublicSection>
  );
}

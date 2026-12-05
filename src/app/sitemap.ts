import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const paths = ["", "/about", "/features", "/pricing", "/listings", "/blog", "/contact", "/login", "/register", "/privacy", "/terms"];
  const entries: MetadataRoute.Sitemap = paths.map((path) => ({
    url: `${base}${path || "/"}`,
    changeFrequency: path === "" || path === "/listings" ? "daily" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
  try {
    const [posts, listings] = await Promise.all([
      prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
      prisma.listing.findMany({ where: { status: "active" }, select: { id: true, updatedAt: true } }),
    ]);
    for (const post of posts) {
      entries.push({ url: `${base}/blog/${post.slug}`, lastModified: post.updatedAt, changeFrequency: "monthly", priority: 0.5 });
    }
    for (const listing of listings) {
      entries.push({ url: `${base}/listings/${listing.id}`, lastModified: listing.updatedAt, changeFrequency: "daily", priority: 0.7 });
    }
  } catch {
    return entries;
  }
  return entries;
}

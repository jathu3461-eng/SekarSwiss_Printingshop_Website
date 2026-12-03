import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL || "http://localhost:3000";
  const [cats, subs, products] = await Promise.all([
    prisma.category.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }),
    prisma.subcategory.findMany({ where: { active: true }, include: { category: { select: { slug: true } } } }),
    prisma.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
  ]);

  const staticRoutes = ["", "/products", "/about", "/gallery", "/offers", "/contact", "/track", "/privacy", "/terms"].map(
    (p) => ({ url: `${base}${p}`, lastModified: new Date() }),
  );
  return [
    ...staticRoutes,
    ...cats.map((c) => ({ url: `${base}/category/${c.slug}`, lastModified: c.updatedAt })),
    ...subs.map((s) => ({ url: `${base}/category/${s.category.slug}/${s.slug}`, lastModified: s.updatedAt })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt })),
  ];
}

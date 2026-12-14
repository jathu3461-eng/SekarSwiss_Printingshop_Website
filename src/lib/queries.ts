import { prisma } from "./db";

const imageOrder = [{ isMain: "desc" as const }, { sortOrder: "asc" as const }, { createdAt: "asc" as const }];

export const productCardInclude = {
  images: { orderBy: imageOrder, take: 2 },
  category: { select: { name: true, slug: true } },
  subcategory: { select: { name: true, slug: true } },
};

function prioritizeWedding<T extends { slug: string; name: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const aW = a.slug === "wedding-invitation" || a.name.toLowerCase().includes("wedding") ? 0 : 1;
    const bW = b.slug === "wedding-invitation" || b.name.toLowerCase().includes("wedding") ? 0 : 1;
    return aW - bW;
  });
}

export async function getNavCategories() {
  const cats = await prisma.category.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      subcategories: { where: { active: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
    },
  });
  return prioritizeWedding(cats);
}

export async function getHomeCategories() {
  const cats = await prisma.category.findMany({
    where: { active: true, showOnHome: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { products: { where: { published: true }, select: { id: true } } },
  });
  return prioritizeWedding(cats).map((c) => ({
    ...c,
    productCount: c.products.length,
    minPrice: null as number | null,
  }));
}

export async function getFeaturedProducts(limit = 8) {
  const [weddingItems, otherItems] = await Promise.all([
    prisma.product.findMany({
      where: {
        published: true,
        category: {
          active: true,
          OR: [{ slug: { contains: "wedding" } }, { name: { contains: "Wedding" } }],
        },
      },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      include: productCardInclude,
      take: limit,
    }),
    prisma.product.findMany({
      where: {
        published: true,
        featured: true,
        category: {
          active: true,
          NOT: { OR: [{ slug: { contains: "wedding" } }, { name: { contains: "Wedding" } }] },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: productCardInclude,
      take: limit,
    }),
  ]);
  return [...weddingItems, ...otherItems].slice(0, limit);
}

export async function getLatestProducts(limit = 8) {
  return prisma.product.findMany({
    where: { published: true, category: { active: true } },
    orderBy: { createdAt: "desc" },
    include: productCardInclude,
    take: limit,
  });
}

export function activeOfferWhere() {
  const now = new Date();
  return {
    active: true,
    AND: [
      { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
      { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
    ],
  };
}

export async function getActiveOffers() {
  return prisma.offer.findMany({ where: activeOfferWhere(), orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
}

export type ProductCardData = Awaited<ReturnType<typeof getLatestProducts>>[number];

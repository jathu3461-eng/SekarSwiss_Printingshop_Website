import { prisma } from "./db";

const imageOrder = [{ isMain: "desc" as const }, { sortOrder: "asc" as const }, { createdAt: "asc" as const }];

export const productCardInclude = {
  images: { orderBy: imageOrder, take: 2 },
  category: { select: { name: true, slug: true } },
  subcategory: { select: { name: true, slug: true } },
};

export async function getNavCategories() {
  return prisma.category.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      subcategories: { where: { active: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
    },
  });
}

export async function getHomeCategories() {
  const cats = await prisma.category.findMany({
    where: { active: true, showOnHome: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { products: { where: { published: true }, select: { price: true, priceType: true } } },
  });
  return cats.map((c) => {
    const priced = c.products.filter((p) => p.priceType !== "REQUEST" && p.price > 0);
    return {
      ...c,
      productCount: c.products.length,
      minPrice: priced.length ? Math.min(...priced.map((p) => p.price)) : null,
    };
  });
}

export async function getFeaturedProducts(limit = 8) {
  return prisma.product.findMany({
    where: { published: true, featured: true, category: { active: true } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: productCardInclude,
    take: limit,
  });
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

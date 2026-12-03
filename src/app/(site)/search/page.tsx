import { ProductCard } from "@/components/site/ProductCard";
import { prisma } from "@/lib/db";
import { productCardInclude } from "@/lib/queries";

export const metadata = { title: "Search Products" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim();

  const products = term
    ? await prisma.product.findMany({
        where: {
          published: true,
          OR: [
            { name: { contains: term } },
            { code: { contains: term } },
            { shortDescription: { contains: term } },
            { category: { name: { contains: term } } },
          ],
        },
        include: productCardInclude,
        take: 40,
      })
    : [];

  return (
    <div className="container-x py-10">
      <h1 className="font-serif text-3xl font-bold text-gray-900">
        {term ? `Search results for “${term}”` : "Search Products"}
      </h1>
      <p className="mt-1 text-sm text-gray-500">{products.length} matching designs</p>

      {products.length === 0 ? (
        <div className="card mt-8 p-10 text-center text-gray-500">
          No matching products found. Try searching “Wedding”, “Flyers”, “Gift Bag” or “SS-P-0001”.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

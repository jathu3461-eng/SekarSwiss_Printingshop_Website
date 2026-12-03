import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductDetailClient } from "@/components/site/ProductDetailClient";
import { ProductGallery } from "@/components/site/ProductGallery";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { prisma } from "@/lib/db";
import { productCardInclude } from "@/lib/queries";
import { isOrderable } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug }, include: { images: { take: 1 } } });
  return {
    title: p?.name || "Product",
    description: p?.shortDescription || undefined,
    openGraph: p?.images[0]?.url ? { images: [p.images[0].url] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, published: true },
    include: {
      category: true,
      subcategory: true,
      images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });
  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, published: true, NOT: { id: product.id } },
    orderBy: { createdAt: "desc" },
    include: productCardInclude,
    take: 4,
  });

  const orderable = isOrderable(product);

  return (
    <div className="container-x py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-gray-500 sm:text-sm">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/category/${product.category.slug}`} className="hover:text-brand-600">{product.category.name}</Link>
        {product.subcategory && (
          <>
            <ChevronRight className="h-4 w-4" />
            <Link href={`/category/${product.category.slug}/${product.subcategory.slug}`} className="hover:text-brand-600">
              {product.subcategory.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-gray-900">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12">
        <Reveal3D className="lg:col-span-6">
          <ProductGallery images={product.images} name={product.name} />
        </Reveal3D>

        <Reveal3D delay={90} className="lg:col-span-6">
          <span className="badge bg-brand-50 text-brand-700">Product ID: {product.code}</span>
          <h1 className="mt-2 font-serif text-3xl font-extrabold text-gray-900 sm:text-4xl">{product.name}</h1>
          {product.shortDescription && <p className="mt-2 text-base text-gray-600">{product.shortDescription}</p>}

          <div className="mt-6">
            <ProductDetailClient
              orderable={orderable}
              product={{
                id: product.id,
                code: product.code,
                name: product.name,
                slug: product.slug,
                price: product.price,
                priceType: product.priceType,
                priceUnit: product.priceUnit,
                minQty: product.minQty,
                stockMode: product.stockMode,
                stockQty: product.stockQty,
                available: product.available,
                published: product.published,
                options: product.options,
                image: product.images[0]?.url || "",
              }}
            />
          </div>

          {product.description && (
            <div className="mt-8 border-t border-gray-100 pt-6">
              <h2 className="font-serif text-lg font-bold text-gray-900">Product Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600">{product.description}</p>
            </div>
          )}
        </Reveal3D>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <Reveal3D>
            <h2 className="font-serif text-2xl font-bold text-gray-900">Similar Designs</h2>
          </Reveal3D>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((r, idx) => (
              <Reveal3D key={r.id} delay={idx * 70}>
                <ProductCard product={r} />
              </Reveal3D>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

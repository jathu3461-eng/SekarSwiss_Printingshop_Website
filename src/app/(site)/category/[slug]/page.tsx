import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { prisma } from "@/lib/db";
import { productCardInclude } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = await prisma.category.findUnique({ where: { slug } });
  return { title: cat?.name || "Category" };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await prisma.category.findFirst({
    where: { slug, active: true },
    include: {
      subcategories: {
        where: { active: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: { _count: { select: { products: { where: { published: true } } } } },
      },
    },
  });
  if (!category) notFound();

  const products = await prisma.product.findMany({
    where: { categoryId: category.id, published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: productCardInclude,
  });

  return (
    <div className="container-x py-8">
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-gray-500 sm:text-sm">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/products" className="hover:text-brand-600">Products</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-gray-900">{category.name}</span>
      </nav>

      <Reveal3D>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#7a0000] via-[#e00000] to-[#990000] p-6 text-white shadow-2xl sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-12">
            <div className="md:col-span-8">
              <span className="badge bg-amber-300 text-[#3b0008]">Collection</span>
              <h1 className="mt-2 font-serif text-3xl font-extrabold sm:text-4xl">{category.name}</h1>
              {category.description && <p className="mt-2 max-w-2xl text-sm text-rose-100 sm:text-base">{category.description}</p>}
            </div>
            {category.image && (
              <div className="md:col-span-4">
                <Tilt3D intensity={12} className="rounded-2xl">
                  <Img src={category.image} alt={category.name} className="aspect-[670/474] w-full rounded-2xl border-2 border-amber-300/50 bg-neutral-950 object-contain shadow-2xl" />
                </Tilt3D>
              </div>
            )}
          </div>
        </div>
      </Reveal3D>

      {/* Subcategories */}
      {category.subcategories.length > 0 && (
        <section className="mt-10">
          <Reveal3D>
            <h2 className="font-serif text-2xl font-bold text-gray-900">Choose {category.name} Type</h2>
          </Reveal3D>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {category.subcategories.map((sub, idx) => (
              <Reveal3D key={sub.id} delay={(idx % 4) * 70}>
                <Tilt3D intensity={11} className="h-full rounded-2xl">
                  <Link
                    href={`/category/${category.slug}/${sub.slug}`}
                    className="card group flex h-full flex-col overflow-hidden transition hover:border-amber-400 hover:shadow-card-hover shine-on-hover"
                  >
                    <div className="h-1.5 w-full bg-gradient-to-r from-[#fe0000] via-amber-400 to-[#b80000]" />
                    <div className="aspect-[670/474] w-full overflow-hidden bg-neutral-950">
                      <Img src={sub.image || category.image} alt={sub.name} className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]" />
                    </div>
                    <div className="flex flex-1 flex-col p-4 text-center">
                      <h3 className="font-serif text-base font-bold text-gray-900 group-hover:text-brand-600 sm:text-lg">
                        {sub.name}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">{sub._count.products} designs</p>
                      <span className="btn-primary btn-sm mt-auto mt-3">
                        View Details <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </Tilt3D>
              </Reveal3D>
            ))}
          </div>
        </section>
      )}

      {/* All products in this category */}
      <section className="mt-12">
        <Reveal3D>
          <h2 className="font-serif text-2xl font-bold text-gray-900">
            {category.subcategories.length > 0 ? `All ${category.name}` : `Available ${category.name}`}
          </h2>
        </Reveal3D>
        {products.length === 0 ? (
          <div className="card mt-5 p-8 text-center text-gray-500">
            No products published in this category yet. Please check back soon or contact us on WhatsApp!
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p, idx) => (
              <Reveal3D key={p.id} delay={(idx % 4) * 70}>
                <ProductCard product={p} />
              </Reveal3D>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

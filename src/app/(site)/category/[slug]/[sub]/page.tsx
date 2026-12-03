import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { prisma } from "@/lib/db";
import { productCardInclude } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; sub: string }> }) {
  const { slug, sub } = await params;
  const cat = await prisma.category.findUnique({ where: { slug } });
  const sc = cat ? await prisma.subcategory.findFirst({ where: { categoryId: cat.id, slug: sub } }) : null;
  return { title: sc ? `${sc.name} – ${cat?.name}` : "Designs" };
}

export default async function SubcategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; sub: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { slug, sub } = await params;
  const { sort } = await searchParams;

  const category = await prisma.category.findFirst({ where: { slug, active: true } });
  if (!category) notFound();

  const subcategory = await prisma.subcategory.findFirst({
    where: { categoryId: category.id, slug: sub, active: true },
  });
  if (!subcategory) notFound();

  const orderBy =
    sort === "price_asc"
      ? [{ price: "asc" as const }]
      : sort === "price_desc"
        ? [{ price: "desc" as const }]
        : [{ sortOrder: "asc" as const }, { createdAt: "desc" as const }];

  const products = await prisma.product.findMany({
    where: { categoryId: category.id, subcategoryId: subcategory.id, published: true },
    orderBy,
    include: productCardInclude,
  });

  return (
    <div className="container-x py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-gray-500 sm:text-sm">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/category/${category.slug}`} className="hover:text-brand-600">{category.name}</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-gray-900">{subcategory.name}</span>
      </nav>

      <Reveal3D>
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#36000d] via-[#800020] to-[#4d0013] p-6 text-white shadow-xl sm:flex-row sm:items-end sm:p-8">
          <div>
            <span className="badge bg-amber-300 text-[#3b0008]">{category.name}</span>
            <h1 className="mt-2 font-serif text-3xl font-extrabold">{subcategory.name}</h1>
            {subcategory.description && <p className="mt-1 text-sm text-rose-100">{subcategory.description}</p>}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              ["", "Featured"],
              ["price_asc", "Price: Low → High"],
              ["price_desc", "Price: High → Low"],
            ].map(([val, label]) => (
              <Link
                key={label}
                href={val ? `?sort=${val}` : "?"}
                className={`rounded-full border px-3.5 py-1.5 font-semibold transition ${
                  (sort || "") === val ? "border-amber-300 bg-amber-300 text-[#3b0008]" : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </Reveal3D>

      {products.length === 0 ? (
        <div className="card mt-8 p-10 text-center text-gray-500">
          No designs published here yet. Please check other subcategories or message us on WhatsApp.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, idx) => (
            <Reveal3D key={p.id} delay={(idx % 4) * 70}>
              <ProductCard product={p} />
            </Reveal3D>
          ))}
        </div>
      )}
    </div>
  );
}

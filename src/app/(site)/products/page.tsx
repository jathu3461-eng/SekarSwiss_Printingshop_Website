import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "All Products & Categories" };
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [cats, s] = await Promise.all([
    prisma.category.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        subcategories: { where: { active: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
        products: { where: { published: true }, select: { price: true, priceType: true } },
      },
    }),
    getSettings(),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-r from-[#7a0000] via-[#e00000] to-[#990000] py-12 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
        <div className="container-x text-center animate-fade-up">
          <span className="badge bg-amber-300 text-[#3b0008]">Full Catalogue</span>
          <h1 className="mt-2 font-serif text-3xl font-extrabold sm:text-4xl">All Product Categories</h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-rose-100">
            Select a category to view all available subcategories, 3D previews and designs.
          </p>
        </div>
      </section>

      <div className="container-x py-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c, idx) => {
            const priced = c.products.filter((p) => p.priceType !== "REQUEST" && p.price > 0);
            const min = priced.length ? Math.min(...priced.map((p) => p.price)) : null;
            return (
              <Reveal3D key={c.id} delay={(idx % 3) * 80}>
                <Tilt3D intensity={10} className="h-full rounded-2xl">
                  <div className="card flex h-full flex-col overflow-hidden transition hover:border-amber-400 hover:shadow-card-hover shine-on-hover">
                    <div className="h-1.5 w-full bg-gradient-to-r from-[#fe0000] via-amber-400 to-[#b80000]" />
                    <Link href={`/category/${c.slug}`} className="block aspect-[670/474] w-full overflow-hidden bg-neutral-950">
                      <Img src={c.image} alt={c.name} className="h-full w-full object-contain transition duration-500 hover:scale-[1.03]" />
                    </Link>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-serif text-xl font-bold text-gray-900">{c.name}</h2>
                        {min !== null && <span className="badge bg-amber-100 text-amber-900">From {formatPrice(min, s.currency)}</span>}
                      </div>
                      {c.description && <p className="mt-2 text-sm text-gray-600">{c.description}</p>}

                      {c.subcategories.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {c.subcategories.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/category/${c.slug}/${sub.slug}`}
                              className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-600 hover:text-white transition"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto pt-5">
                        <Link href={`/category/${c.slug}`} className="btn-primary w-full">
                          View Details <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </Tilt3D>
              </Reveal3D>
            );
          })}
        </div>
      </div>
    </div>
  );
}

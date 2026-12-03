import Link from "next/link";
import { Plus } from "lucide-react";
import { toggleProductFieldAction } from "@/app/admin/actions";
import { Img } from "@/components/ui/Img";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { isOrderable, priceLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { q = "", cat = "" } = await searchParams;
  const [products, categories, s] = await Promise.all([
    prisma.product.findMany({
      where: {
        ...(cat ? { categoryId: cat } : {}),
        ...(q ? { OR: [{ name: { contains: q } }, { code: { contains: q } }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }], take: 1 },
        _count: { select: { images: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    getSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">{products.length} products</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary btn-sm">
          <Plus className="h-4 w-4" /> Add Product
        </Link>
      </div>

      <form className="card flex flex-wrap gap-3 p-4">
        <input name="q" defaultValue={q} placeholder="Search name or ID…" className="input max-w-xs" />
        <select name="cat" defaultValue={cat} className="input max-w-xs">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button className="btn-outline btn-sm">Filter</button>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => {
                const ok = isOrderable(p);
                return (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Img src={p.images[0]?.url} alt={p.name} className="h-12 w-12 rounded-lg object-cover bg-brand-50" />
                        <div>
                          <Link href={`/admin/products/${p.id}`} className="font-semibold text-gray-900 hover:text-brand-600">
                            {p.name}
                          </Link>
                          <p className="text-xs text-gray-400">{p.code} · {p._count.images} img(s)</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {p.category.name}
                      {p.subcategory ? ` / ${p.subcategory.name}` : ""}
                    </td>
                    <td className="px-4 py-3 font-semibold text-brand-600">{priceLabel(p, s.currency)}</td>
                    <td className="px-4 py-3 text-xs">
                      {p.stockMode === "MADE_TO_ORDER" ? "Made to order" : `${p.stockQty} pcs`}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <form action={toggleProductFieldAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="field" value="published" />
                          <button className={`badge ${p.published ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"}`}>
                            {p.published ? "Published" : "Hidden"}
                          </button>
                        </form>
                        <form action={toggleProductFieldAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="field" value="available" />
                          <button className={`badge ${ok ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"}`}>
                            {ok ? "In Stock" : "Out of Stock"}
                          </button>
                        </form>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/products/${p.id}`} className="text-xs font-semibold text-brand-600 hover:underline">
                        Edit &amp; Images
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

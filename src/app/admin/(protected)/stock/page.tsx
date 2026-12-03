import { updateStockPriceAction } from "@/app/admin/actions";
import { Img } from "@/components/ui/Img";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminStockPage() {
  const products = await prisma.product.findMany({
    orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
    include: {
      category: { select: { name: true } },
      images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }], take: 1 },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-extrabold text-gray-900">Stock &amp; Price Management</h1>
        <p className="text-sm text-gray-500">Quickly update prices, availability and physical stock quantities.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock Mode</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <Img src={p.images[0]?.url} alt="" className="h-10 w-10 rounded-lg object-cover bg-brand-50" />
                      <div>
                        <p className="font-medium text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.code} · {p.category.name}</p>
                      </div>
                    </div>
                  </td>
                  <td colSpan={5} className="px-4 py-2.5">
                    <form action={updateStockPriceAction} className="flex flex-wrap items-center gap-3">
                      <input type="hidden" name="id" value={p.id} />
                      <input name="price" type="number" step="0.01" min="0" defaultValue={p.price} className="input w-24 py-1.5 text-sm" />
                      <select name="stockMode" defaultValue={p.stockMode} className="input w-40 py-1.5 text-xs">
                        <option value="MADE_TO_ORDER">Made to Order</option>
                        <option value="PHYSICAL">Physical Stock</option>
                      </select>
                      <input name="stockQty" type="number" min="0" defaultValue={p.stockQty} className="input w-20 py-1.5 text-sm" />
                      <label className="flex items-center gap-1.5 text-xs">
                        <input type="checkbox" name="available" defaultChecked={p.available} /> Available
                      </label>
                      <button className="btn-primary btn-sm">Save</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

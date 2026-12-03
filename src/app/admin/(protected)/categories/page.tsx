import { Trash2 } from "lucide-react";
import {
  createCategoryAction,
  createSubcategoryAction,
  deleteCategoryAction,
  deleteSubcategoryAction,
  updateCategoryAction,
} from "@/app/admin/actions";
import { Img } from "@/components/ui/Img";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      subcategories: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } },
      _count: { select: { products: true } },
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-extrabold text-gray-900">Categories &amp; Subcategories</h1>
        <p className="text-sm text-gray-500">
          Add new categories anytime (for example <b>Return Gifts</b>). They appear automatically on the homepage &amp; menu.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add Main Category */}
        <form action={createCategoryAction} className="card space-y-4 p-5">
          <h2 className="font-serif text-lg font-bold text-gray-900">+ Add Main Category</h2>
          <div>
            <label className="label">Category Name *</label>
            <input name="name" required className="input" placeholder="e.g. Return Gifts" />
          </div>
          <div>
            <label className="label">Description</label>
            <input name="description" className="input" placeholder="Short description for customers" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Category Image</label>
              <input name="image" type="file" accept="image/*" className="input py-2 text-xs" />
            </div>
            <div>
              <label className="label">Display Order</label>
              <input name="sortOrder" type="number" defaultValue={categories.length + 1} className="input" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="showOnHome" defaultChecked /> Show on Homepage
          </label>
          <button className="btn-primary btn-sm">Add Category</button>
        </form>

        {/* Add Subcategory */}
        <form action={createSubcategoryAction} className="card space-y-4 p-5">
          <h2 className="font-serif text-lg font-bold text-gray-900">+ Add Subcategory</h2>
          <div>
            <label className="label">Parent Category *</label>
            <select name="categoryId" required className="input">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Subcategory Name *</label>
            <input name="name" required className="input" placeholder="e.g. Wedding Return Gifts" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Subcategory Image</label>
              <input name="image" type="file" accept="image/*" className="input py-2 text-xs" />
            </div>
            <div>
              <label className="label">Display Order</label>
              <input name="sortOrder" type="number" defaultValue={1} className="input" />
            </div>
          </div>
          <button className="btn-primary btn-sm">Add Subcategory</button>
        </form>
      </div>

      {/* Existing Categories */}
      <div className="space-y-4">
        {categories.map((cat) => (
          <div key={cat.id} className="card p-5">
            <form action={updateCategoryAction} className="grid items-end gap-4 md:grid-cols-12">
              <input type="hidden" name="id" value={cat.id} />
              <div className="flex items-center gap-3 md:col-span-3">
                <Img src={cat.image} alt={cat.name} className="h-14 w-14 shrink-0 rounded-xl object-cover bg-brand-50" />
                <div className="flex-1">
                  <label className="label text-xs">Name</label>
                  <input name="name" defaultValue={cat.name} required className="input py-1.5 text-sm font-semibold" />
                </div>
              </div>
              <div className="md:col-span-3">
                <label className="label text-xs">Description</label>
                <input name="description" defaultValue={cat.description} className="input py-1.5 text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="label text-xs">Replace Image</label>
                <input name="image" type="file" accept="image/*" className="input py-1.5 text-xs" />
              </div>
              <div className="md:col-span-1">
                <label className="label text-xs">Order</label>
                <input name="sortOrder" type="number" defaultValue={cat.sortOrder} className="input py-1.5 text-sm" />
              </div>
              <div className="flex flex-col gap-1 text-xs md:col-span-2">
                <label className="flex items-center gap-1.5"><input type="checkbox" name="active" defaultChecked={cat.active} /> Active</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" name="showOnHome" defaultChecked={cat.showOnHome} /> Homepage</label>
                <span className="text-gray-400">{cat._count.products} products</span>
              </div>
              <div className="flex items-center gap-2 md:col-span-1">
                <button className="btn-primary btn-sm">Save</button>
              </div>
            </form>

            {cat._count.products === 0 && (
              <form action={deleteCategoryAction} className="mt-2 text-right">
                <input type="hidden" name="id" value={cat.id} />
                <button className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline">
                  <Trash2 className="h-3.5 w-3.5" /> Delete empty category
                </button>
              </form>
            )}

            {cat.subcategories.length > 0 && (
              <div className="mt-4 border-t border-gray-100 pt-3">
                <p className="mb-2 text-xs font-semibold uppercase text-gray-400">Subcategories</p>
                <div className="flex flex-wrap gap-2">
                  {cat.subcategories.map((sub) => (
                    <div key={sub.id} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs">
                      <Img src={sub.image || cat.image} alt="" className="h-6 w-6 rounded object-cover" />
                      <span className="font-medium text-gray-800">{sub.name}</span>
                      <span className="text-gray-400">({sub._count.products})</span>
                      {sub._count.products === 0 && (
                        <form action={deleteSubcategoryAction}>
                          <input type="hidden" name="id" value={sub.id} />
                          <button className="text-red-500 hover:text-red-700" title="Delete subcategory">×</button>
                        </form>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

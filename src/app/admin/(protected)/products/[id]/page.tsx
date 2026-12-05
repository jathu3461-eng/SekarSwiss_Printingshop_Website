import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Star, Trash2 } from "lucide-react";
import {
  deleteProductAction,
  deleteProductImageAction,
  setMainImageAction,
  updateProductAction,
} from "@/app/admin/actions";
import { ProductForm } from "@/components/admin/ProductForm";
import { Img } from "@/components/ui/Img";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] } },
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { subcategories: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
    }),
  ]);
  if (!product) notFound();

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-gray-500">{product.code}</p>
          <h1 className="font-serif text-2xl font-extrabold text-gray-900">{product.name}</h1>
        </div>
        <div className="flex gap-2">
          <Link href={`/product/${product.slug}`} target="_blank" className="btn-outline btn-sm">
            <ExternalLink className="h-3.5 w-3.5" /> View Live
          </Link>
          <form action={deleteProductAction}>
            <input type="hidden" name="id" value={product.id} />
            <button className="btn btn-sm bg-red-600 text-white hover:bg-red-700">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </form>
        </div>
      </div>

      {/* Image gallery manager */}
      <div className="card p-6">
        <h2 className="font-serif text-lg font-bold text-gray-900">Product Image Gallery ({product.images.length})</h2>
        <p className="text-xs text-gray-500">All images here appear on the product page. Set the main cover image or remove images.</p>

        {product.images.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">No images uploaded yet. Upload below.</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {product.images.map((img) => (
              <div key={img.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="relative aspect-[670/474] bg-neutral-950">
                  <Img src={img.url} alt={img.alt} className="h-full w-full object-contain" />
                  {img.isMain && (
                    <span className="badge absolute left-2 top-2 bg-brand-600 text-white">Main</span>
                  )}
                </div>
                <div className="flex items-center justify-between p-2 text-xs">
                  {!img.isMain ? (
                    <form action={setMainImageAction}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="imageId" value={img.id} />
                      <button className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline">
                        <Star className="h-3 w-3" /> Set Main
                      </button>
                    </form>
                  ) : (
                    <span className="text-gray-400">Cover</span>
                  )}
                  <form action={deleteProductImageAction}>
                    <input type="hidden" name="imageId" value={img.id} />
                    <button className="text-red-600 hover:underline">Delete</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ProductForm categories={categories} product={product} action={updateProductAction} submitLabel="Save Changes & Upload Images" />
    </div>
  );
}

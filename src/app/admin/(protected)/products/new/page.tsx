import { createProductAction } from "@/app/admin/actions";
import { ProductForm } from "@/components/admin/ProductForm";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { subcategories: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
  });

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="font-serif text-2xl font-extrabold text-gray-900">Add New Product</h1>
      <ProductForm categories={categories} action={createProductAction} submitLabel="Create Product" />
    </div>
  );
}

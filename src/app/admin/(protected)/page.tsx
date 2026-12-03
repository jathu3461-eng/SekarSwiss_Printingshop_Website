import Link from "next/link";
import { AlertTriangle, Boxes, FolderTree, Package, Plus, ShoppingBag } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatDate, formatPrice, statusInfo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    totalProducts,
    totalCategories,
    availableProducts,
    physicalOut,
    lowStockList,
    newOrders,
    pendingOrders,
    completedOrders,
    recentOrders,
    s,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.product.count({ where: { published: true, available: true } }),
    prisma.product.count({ where: { OR: [{ available: false }, { stockMode: "PHYSICAL", stockQty: { lte: 0 } }] } }),
    prisma.product.findMany({
      where: { stockMode: "PHYSICAL", stockQty: { lte: 20 } },
      orderBy: { stockQty: "asc" },
      take: 5,
    }),
    prisma.order.count({ where: { status: "NEW" } }),
    prisma.order.count({ where: { status: { in: ["CONFIRMED", "DESIGN", "PRINTING", "READY"] } } }),
    prisma.order.count({ where: { status: "COMPLETED" } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { items: true } }),
    getSettings(),
  ]);

  const stats = [
    { label: "Total Products", val: totalProducts, icon: Package, color: "text-brand-600 bg-brand-50" },
    { label: "Categories", val: totalCategories, icon: FolderTree, color: "text-purple-600 bg-purple-50" },
    { label: "Available", val: availableProducts, icon: Boxes, color: "text-green-600 bg-green-50" },
    { label: "Out of Stock", val: physicalOut, icon: AlertTriangle, color: "text-amber-600 bg-amber-50" },
    { label: "New Orders", val: newOrders, icon: ShoppingBag, color: "text-blue-600 bg-blue-50" },
    { label: "In Progress", val: pendingOrders, icon: ShoppingBag, color: "text-indigo-600 bg-indigo-50" },
    { label: "Completed", val: completedOrders, icon: ShoppingBag, color: "text-emerald-600 bg-emerald-50" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold text-gray-900 sm:text-3xl">Dashboard</h1>
          <p className="text-sm text-gray-500">Overview of SEKAR SWISS products, stock &amp; customer orders</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/categories" className="btn-outline btn-sm"><Plus className="h-4 w-4" /> Add Category</Link>
          <Link href="/admin/products/new" className="btn-primary btn-sm"><Plus className="h-4 w-4" /> Add Product</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {stats.map((st) => (
          <div key={st.label} className="card p-4">
            <div className={`inline-flex rounded-xl p-2 ${st.color}`}>
              <st.icon className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">{st.val}</p>
            <p className="text-xs text-gray-500">{st.label}</p>
          </div>
        ))}
      </div>

      {lowStockList.length > 0 && (
        <div className="card border-amber-200 bg-amber-50/70 p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4" /> Low Physical Stock Alert
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {lowStockList.map((p) => (
              <Link key={p.id} href={`/admin/products/${p.id}`} className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-amber-900 shadow-sm hover:underline">
                {p.name} ({p.stockQty} left)
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-serif text-lg font-bold text-gray-900">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs font-semibold text-brand-600 hover:underline">View All →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Est. Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No orders yet.</td></tr>
              ) : (
                recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-semibold text-brand-600">
                      <Link href={`/admin/orders/${o.id}`} className="hover:underline">{o.orderNo}</Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{o.name}</p>
                      <p className="text-xs text-gray-500">{o.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">{o.items.length} product(s)</td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(o.estTotal, s.currency)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${statusInfo(o.status).color}`}>{statusInfo(o.status).label}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(o.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

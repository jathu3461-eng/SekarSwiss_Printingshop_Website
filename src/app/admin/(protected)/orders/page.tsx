import Link from "next/link";
import { Download } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { ORDER_STATUSES, formatDate, formatPrice, statusInfo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "" } = await searchParams;
  const [orders, s] = await Promise.all([
    prisma.order.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    getSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold text-gray-900">Customer Orders</h1>
          <p className="text-sm text-gray-500">{orders.length} order(s)</p>
        </div>
        <a href="/api/admin/orders/export" className="btn-outline btn-sm">
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/orders"
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${!status ? "bg-brand-600 text-white" : "bg-white text-gray-700 border"}`}
        >
          All
        </Link>
        {ORDER_STATUSES.map((st) => (
          <Link
            key={st.value}
            href={`/admin/orders?status=${st.value}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${status === st.value ? "bg-brand-600 text-white" : "bg-white text-gray-700 border"}`}
          >
            {st.label}
          </Link>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-3">Order Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Required Date</th>
                <th className="px-4 py-3">Est. Total</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-500">No orders found.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-bold text-brand-600">
                      <Link href={`/admin/orders/${o.id}`} className="hover:underline">{o.orderNo}</Link>
                      <p className="text-[11px] font-sans font-normal text-gray-400">{formatDate(o.createdAt, true)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{o.name}</p>
                      <p className="text-xs text-gray-500">{o.phone} · {o.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{formatDate(o.requiredDate)}</td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(o.estTotal, s.currency)}</td>
                    <td className="px-4 py-3 text-xs">
                      <span className={`badge ${o.emailSent ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                        {o.emailSent ? "Sent" : "Not sent"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${statusInfo(o.status).color}`}>{statusInfo(o.status).label}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="text-xs font-semibold text-brand-600 hover:underline">
                        Manage →
                      </Link>
                    </td>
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

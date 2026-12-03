import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail } from "lucide-react";
import { resendOrderEmailAction, updateOrderAction } from "@/app/admin/actions";
import { PrintButton } from "@/components/admin/PrintButton";
import { Img } from "@/components/ui/Img";
import { WhatsAppIcon } from "@/components/ui/icons";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { ORDER_STATUSES, formatDate, formatPrice, statusInfo, whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [order, s] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: { items: true, history: { orderBy: { createdAt: "desc" } } },
    }),
    getSettings(),
  ]);
  if (!order) notFound();

  const waHref = whatsappLink(
    order.whatsapp || order.phone,
    `Hello ${order.name}, regarding your SEKAR SWISS order ${order.orderNo}:`,
  );

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/orders" className="text-xs text-gray-500 hover:text-brand-600 no-print">← All Orders</Link>
          <h1 className="mt-1 font-mono text-2xl font-extrabold text-brand-600">{order.orderNo}</h1>
          <p className="text-xs text-gray-500">Submitted {formatDate(order.createdAt, true)}</p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa btn-sm">
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp Customer
          </a>
          <form action={resendOrderEmailAction}>
            <input type="hidden" name="id" value={order.id} />
            <button className="btn-outline btn-sm">
              <Mail className="h-4 w-4" /> {order.emailSent ? "Resend Email" : "Send Order Email"}
            </button>
          </form>
          <PrintButton />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="card p-5">
            <h2 className="font-serif text-lg font-bold text-gray-900">Customer Details</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-gray-500">Name</dt><dd className="font-medium">{order.name}</dd></div>
              <div><dt className="text-xs text-gray-500">Phone</dt><dd>{order.phone}</dd></div>
              <div><dt className="text-xs text-gray-500">WhatsApp</dt><dd>{order.whatsapp || "-"}</dd></div>
              <div><dt className="text-xs text-gray-500">Email</dt><dd>{order.email}</dd></div>
              <div><dt className="text-xs text-gray-500">Required Date</dt><dd>{formatDate(order.requiredDate)}</dd></div>
              <div><dt className="text-xs text-gray-500">Delivery</dt><dd>{order.delivery}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-gray-500">Address</dt><dd>{order.address || "-"}</dd></div>
            </dl>
            {order.notes && (
              <div className="mt-4 rounded-xl bg-gray-50 p-3 text-sm">
                <p className="text-xs font-semibold text-gray-500">Customisation / Wording</p>
                <p className="mt-1 whitespace-pre-wrap">{order.notes}</p>
              </div>
            )}
            {order.fileUrl && (
              <div className="mt-3">
                <a href={order.fileUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-600 underline">
                  Download Customer Attachment
                </a>
              </div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="font-serif text-lg font-bold text-gray-900">Ordered Products</h2>
            <div className="mt-3 divide-y divide-gray-100">
              {order.items.map((i) => (
                <div key={i.id} className="flex items-center gap-3 py-3 text-sm">
                  <Img src={i.imageSnapshot} alt="" className="h-14 w-14 rounded-lg object-cover bg-brand-50" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{i.nameSnapshot}</p>
                    <p className="text-xs text-gray-500">{i.productCode} · Qty: <b>{i.qty}</b> {i.options ? `· ${i.options}` : ""}</p>
                  </div>
                  <div className="text-right font-semibold">
                    {i.priceType === "REQUEST" ? "On request" : formatPrice(i.priceSnapshot * i.qty, s.currency)}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-gray-100 pt-3 font-bold">
              <span>Estimated Total</span>
              <span className="text-brand-600">{formatPrice(order.estTotal, s.currency)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5 no-print">
          <form action={updateOrderAction} className="card space-y-4 p-5">
            <input type="hidden" name="id" value={order.id} />
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-gray-900">Update Status</h2>
              <span className={`badge ${statusInfo(order.status).color}`}>{statusInfo(order.status).label}</span>
            </div>
            <div>
              <label className="label">Order Status</label>
              <select name="status" defaultValue={order.status} className="input">
                {ORDER_STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>{st.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Customer Update Note (optional)</label>
              <input name="statusNote" className="input" placeholder="e.g. Proof sent for approval" />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" name="notifyCustomer" defaultChecked /> Email customer when status changes
            </label>
            <div>
              <label className="label">Internal Admin Notes</label>
              <textarea name="adminNotes" rows={3} defaultValue={order.adminNotes} className="input" placeholder="Private notes for staff…" />
            </div>
            <button className="btn-primary w-full">Save Update</button>
          </form>

          <div className="card p-5">
            <h2 className="font-serif text-base font-bold text-gray-900">Status History</h2>
            <div className="mt-3 space-y-2 border-l-2 border-brand-200 pl-3 text-xs">
              {order.history.map((h) => (
                <div key={h.id}>
                  <span className="font-semibold">{statusInfo(h.status).label}</span> ·{" "}
                  <span className="text-gray-400">{formatDate(h.createdAt, true)}</span>
                  {h.note && <p className="text-gray-600">{h.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

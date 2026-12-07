import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, PackageSearch } from "lucide-react";
import { BankInfoCard } from "@/components/site/BankInfoCard";
import { WhatsAppIcon } from "@/components/ui/icons";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatDate, formatPrice, whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const [order, s] = await Promise.all([
    prisma.order.findUnique({ where: { orderNo }, include: { items: true } }),
    getSettings(),
  ]);
  if (!order) notFound();

  const waHref = whatsappLink(
    s.whatsapp,
    `Hello ${s.siteName}, I just submitted order ${order.orderNo} (${order.name}). Please confirm my order.`,
  );

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-2xl card p-6 sm:p-10 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
        <h1 className="mt-4 font-serif text-3xl font-extrabold text-gray-900">Order Submitted Successfully!</h1>
        <p className="mt-2 text-sm text-gray-600">
          Thank you, <b>{order.name}</b>. A confirmation email has been sent to <b>{order.email}</b>, and our team will contact you shortly to confirm your design proof &amp; final quotation.
        </p>

        <div className="mt-6 rounded-2xl bg-brand-50 p-4">
          <p className="text-xs uppercase tracking-wider text-brand-700">Your Order Reference</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-brand-600">{order.orderNo}</p>
          <p className="mt-1 text-xs text-gray-500">Placed on {formatDate(order.createdAt, true)}</p>
        </div>

        <div className="mt-6 text-left">
          <h2 className="font-semibold text-gray-900">Items Ordered</h2>
          <div className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-100">
            {order.items.map((i) => (
              <div key={i.id} className="flex justify-between p-3 text-sm">
                <div>
                  <p className="font-medium text-gray-900">{i.nameSnapshot}</p>
                  <p className="text-xs text-gray-500">Qty: {i.qty} {i.options ? `· ${i.options}` : ""}</p>
                </div>
                <span className="font-semibold">
                  {i.priceType === "REQUEST" ? "On request" : formatPrice(i.priceSnapshot * i.qty, s.currency)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-base font-bold">
            <span>Estimated Total</span>
            <span className="text-brand-600">{formatPrice(order.estTotal, s.currency)}</span>
          </div>
        </div>

        <div className="mt-6 text-left">
          <BankInfoCard bank={s} orderNo={order.orderNo} />
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa">
            <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
          </a>
          <Link href={`/track?order=${order.orderNo}`} className="btn-outline">
            <PackageSearch className="h-4 w-4" /> Track Order
          </Link>
          <Link href="/products" className="btn-primary">Continue Browsing</Link>
        </div>
      </div>
    </div>
  );
}

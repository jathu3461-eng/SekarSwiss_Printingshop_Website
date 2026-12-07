"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Send, ShoppingBag } from "lucide-react";
import { BankInfoCard } from "@/components/site/BankInfoCard";
import { BUY_NOW_KEY, lineTotal, useCart, type CartItem } from "@/components/site/CartProvider";
import { useSettings } from "@/components/site/SettingsProvider";
import { Img } from "@/components/ui/Img";
import { formatPrice } from "@/lib/utils";

function OrderFormContent() {
  const router = useRouter();
  const params = useSearchParams();
  const isDirect = params.get("mode") === "direct";
  const { items: cartItems, ready, clear } = useCart();
  const s = useSettings();

  const [directItems, setDirectItems] = useState<CartItem[]>([]);
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [phone, setPhone] = useState("");
  const [delivery, setDelivery] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (isDirect) {
      try {
        const raw = sessionStorage.getItem(BUY_NOW_KEY);
        if (raw) setDirectItems(JSON.parse(raw));
      } catch {
        /* ignore */
      }
    }
  }, [isDirect]);

  const orderItems = isDirect && directItems.length ? directItems : cartItems;
  const estTotal = orderItems.reduce((n, i) => n + lineTotal(i), 0);

  if (!ready) return <div className="container-x py-16 text-center text-gray-500">Loading…</div>;

  if (orderItems.length === 0) {
    return (
      <div className="container-x py-16 text-center">
        <ShoppingBag className="mx-auto h-14 w-14 text-brand-300" />
        <h1 className="mt-4 font-serif text-2xl font-bold text-gray-900">No products selected</h1>
        <p className="mt-2 text-sm text-gray-600">Choose a design first before submitting an order.</p>
        <Link href="/products" className="btn-primary mt-6">Browse Products</Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setErr("");
    const fd = new FormData(e.currentTarget);
    fd.set(
      "items",
      JSON.stringify(orderItems.map((i) => ({ productId: i.productId, qty: i.qty, options: i.options }))),
    );
    if (sameWhatsapp) fd.set("whatsapp", phone);

    try {
      const res = await fetch("/api/orders", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order submission failed.");
      if (isDirect) sessionStorage.removeItem(BUY_NOW_KEY);
      else clear();
      router.push(`/order/success/${encodeURIComponent(data.orderNo)}`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not submit order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container-x py-10">
      <h1 className="font-serif text-3xl font-extrabold text-gray-900">Complete Your Order</h1>
      <p className="mt-1 text-sm text-gray-600">
        Fill in your contact &amp; customisation details. Your order will be sent directly to our team.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <form onSubmit={onSubmit} className="card space-y-5 p-6 lg:col-span-7">
          <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hidden" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Full Name *</label>
              <input name="name" required className="input" placeholder="e.g. Karthik Selvan" />
            </div>
            <div>
              <label className="label">Email Address *</label>
              <input name="email" type="email" required className="input" placeholder="you@example.com" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Phone Number *</label>
              <input
                name="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input"
                placeholder="+41 79 …"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="label">WhatsApp Number</label>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs text-gray-600">
                  <input type="checkbox" checked={sameWhatsapp} onChange={(e) => setSameWhatsapp(e.target.checked)} />
                  Same as phone
                </label>
              </div>
              <input
                name="whatsapp"
                type="tel"
                disabled={sameWhatsapp}
                value={sameWhatsapp ? phone : undefined}
                className="input disabled:bg-gray-50"
                placeholder="+41 79 …"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Required / Event Date *</label>
              <input name="requiredDate" type="date" required className="input" />
            </div>
            <div>
              <label className="label">Delivery Preference *</label>
              <select
                name="delivery"
                value={delivery}
                onChange={(e) => setDelivery(e.target.value as "PICKUP" | "DELIVERY")}
                className="input"
              >
                <option value="PICKUP">Pickup from SEKAR SWISS</option>
                <option value="DELIVERY">Delivery to Address</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Address / City {delivery === "DELIVERY" ? "*" : "(optional)"}</label>
            <input name="address" required={delivery === "DELIVERY"} className="input" placeholder="Street, postal code, city" />
          </div>

          <div>
            <label className="label">Wording / Names / Customisation Details</label>
            <textarea
              name="notes"
              rows={4}
              className="input"
              placeholder="Write bride & groom names, event date/venue, Tamil/English wording, colour notes…"
            />
          </div>

          <div>
            <label className="label">Upload Logo, Photo or Wording File (optional, max 10 MB)</label>
            <input name="file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="input py-2 text-xs" />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-gray-600">
            <input type="checkbox" required className="mt-0.5" />
            <span>
              I agree to the <Link href="/privacy" className="text-brand-600 underline">Privacy Policy</Link> and understand that final pricing &amp; proof will be confirmed by SEKAR SWISS.
            </span>
          </label>

          {err && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</div>}

          <button disabled={submitting} className="btn-primary w-full py-3.5 text-base">
            <Send className="h-4 w-4" /> {submitting ? "Submitting Order…" : "Submit Order Request"}
          </button>
        </form>

        <div className="space-y-5 lg:col-span-5">
          <div className="card p-6">
            <h2 className="font-serif text-xl font-bold text-gray-900">Selected Products</h2>
            <div className="mt-4 divide-y divide-gray-100">
              {orderItems.map((i) => (
                <div key={i.key} className="flex items-center gap-3 py-3">
                  <Img src={i.image} alt={i.name} className="w-20 aspect-[670/474] shrink-0 rounded-lg bg-neutral-950 object-contain" />
                  <div className="flex-1 text-sm">
                    <p className="font-semibold text-gray-900">{i.name}</p>
                    <p className="text-xs text-gray-500">
                      {i.code} · Qty: <b>{i.qty}</b> {i.options ? `· ${i.options}` : ""}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-brand-600">
                    {i.priceType === "REQUEST" ? "On request" : formatPrice(lineTotal(i), s.currency)}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-gray-100 pt-4">
              <span className="font-semibold text-gray-700">Estimated Total</span>
              <span className="text-xl font-extrabold text-brand-600">{formatPrice(estTotal, s.currency)}</span>
            </div>
            <p className="mt-2 text-xs text-gray-500">{s.orderNote}</p>
          </div>
          <BankInfoCard bank={s} compact />
        </div>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-gray-500">Loading…</div>}>
      <OrderFormContent />
    </Suspense>
  );
}

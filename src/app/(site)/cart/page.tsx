"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { lineTotal, useCart } from "@/components/site/CartProvider";
import { useSettings } from "@/components/site/SettingsProvider";
import { Img } from "@/components/ui/Img";
import { formatPrice, priceLabel } from "@/lib/utils";

export default function CartPage() {
  const { items, ready, total, update, remove, clear } = useCart();
  const s = useSettings();

  if (!ready) return <div className="container-x py-16 text-center text-gray-500">Loading cart…</div>;

  if (items.length === 0) {
    return (
      <div className="container-x py-16 text-center">
        <ShoppingBag className="mx-auto h-14 w-14 text-brand-300" />
        <h1 className="mt-4 font-serif text-3xl font-bold text-gray-900">Your Cart is Empty</h1>
        <p className="mt-2 text-sm text-gray-600">Browse our invitation cards, flyers and gift bags to get started.</p>
        <Link href="/products" className="btn-primary mt-6">
          Explore Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <h1 className="font-serif text-3xl font-extrabold text-gray-900">Your Shopping Cart</h1>
        <button onClick={clear} className="btn-ghost btn-sm text-red-600">
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div key={item.key} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <Link href={`/product/${item.slug}`} className="w-32 aspect-[670/474] shrink-0 overflow-hidden rounded-xl bg-neutral-950">
                <Img src={item.image} alt={item.name} className="h-full w-full object-contain" />
              </Link>
              <div className="flex-1">
                <p className="text-xs text-gray-400">{item.code}</p>
                <Link href={`/product/${item.slug}`} className="font-bold text-gray-900 hover:text-brand-600">
                  {item.name}
                </Link>
                {item.options && <p className="mt-0.5 text-xs text-gray-600">{item.options}</p>}
                <p className="mt-1 text-sm font-semibold text-brand-600">
                  {priceLabel(item, s.currency)} <span className="text-xs font-normal text-gray-500">{item.priceUnit}</span>
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-gray-200">
                  <button
                    onClick={() => update(item.key, item.qty - (item.minQty >= 50 ? 25 : 1))}
                    className="p-2 text-gray-600 hover:text-brand-600"
                    aria-label="Decrease"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min={item.minQty || 1}
                    value={item.qty}
                    onChange={(e) => update(item.key, Number(e.target.value))}
                    className="w-16 border-x border-gray-200 py-1.5 text-center text-sm font-semibold focus:outline-none"
                  />
                  <button
                    onClick={() => update(item.key, item.qty + (item.minQty >= 50 ? 25 : 1))}
                    className="p-2 text-gray-600 hover:text-brand-600"
                    aria-label="Increase"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">
                    {item.priceType === "REQUEST" ? "On request" : formatPrice(lineTotal(item), s.currency)}
                  </p>
                  <button onClick={() => remove(item.key)} className="mt-1 inline-flex items-center gap-1 text-xs text-red-600 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="card sticky top-24 p-6">
            <h2 className="font-serif text-xl font-bold text-gray-900">Order Summary</h2>
            <div className="mt-4 space-y-2 border-b border-gray-100 pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Products</span>
                <span className="font-semibold">{items.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Estimated Total</span>
                <span className="text-lg font-extrabold text-brand-600">{formatPrice(total, s.currency)}</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-gray-500">{s.orderNote}</p>
            <Link href="/order" className="btn-primary mt-5 w-full py-3">
              Proceed to Order Form <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

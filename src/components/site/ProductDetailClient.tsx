"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import { BUY_NOW_KEY, useCart } from "./CartProvider";
import { useSettings } from "./SettingsProvider";
import { formatPrice, parseOptions, priceLabel, whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/ui/icons";

type Props = {
  product: {
    id: string;
    code: string;
    name: string;
    slug: string;
    price: number;
    priceType: string;
    priceUnit: string;
    minQty: number;
    stockMode: string;
    stockQty: number;
    available: boolean;
    published: boolean;
    options: string;
    image: string;
  };
  orderable: boolean;
};

export function ProductDetailClient({ product, orderable }: Props) {
  const router = useRouter();
  const { add } = useCart();
  const s = useSettings();
  const optionGroups = parseOptions(product.options);
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(optionGroups.map((g) => [g.name, g.values[0] || ""])),
  );
  const [qty, setQty] = useState(Math.max(1, product.minQty));
  const maxQty = product.stockMode === "PHYSICAL" ? product.stockQty : null;

  const optionString = optionGroups.map((g) => `${g.name}: ${selected[g.name]}`).join(", ");
  const siteUrl = typeof window !== "undefined" ? window.location.href : "";
  const waText = `Hello ${s.siteName}, I am interested in ${product.name} (${product.code}). Quantity: ${qty}${optionString ? ` (${optionString})` : ""}. Please provide more details. ${siteUrl}`;

  function buildItem() {
    return {
      productId: product.id,
      slug: product.slug,
      code: product.code,
      name: product.name,
      image: product.image,
      price: product.price,
      priceType: product.priceType,
      priceUnit: product.priceUnit,
      minQty: product.minQty,
      maxQty,
      qty,
      options: optionString,
    };
  }

  function onOrderNow() {
    if (!orderable) return;
    const item = buildItem();
    sessionStorage.setItem(BUY_NOW_KEY, JSON.stringify([{ ...item, key: `${item.productId}::${item.options}` }]));
    router.push("/order?mode=direct");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="text-3xl font-extrabold text-brand-600">{priceLabel(product, s.currency)}</span>
        {product.priceType !== "REQUEST" && <span className="text-sm text-gray-500">{product.priceUnit}</span>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {orderable ? (
          <span className="badge bg-green-100 text-green-700">
            <Check className="h-3.5 w-3.5" />
            {product.stockMode === "PHYSICAL" ? `In Stock (${product.stockQty})` : "Available to Print"}
          </span>
        ) : (
          <span className="badge bg-red-100 text-red-700">Currently Out of Stock</span>
        )}
        {product.minQty > 1 && <span className="badge bg-brand-50 text-brand-700">Min. order: {product.minQty}</span>}
      </div>

      {optionGroups.map((g) => (
        <div key={g.name}>
          <p className="mb-2 text-sm font-semibold text-gray-700">{g.name}</p>
          <div className="flex flex-wrap gap-2">
            {g.values.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setSelected((prev) => ({ ...prev, [g.name]: v }))}
                className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                  selected[g.name] === v
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-gray-200 text-gray-700 hover:border-brand-300"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div>
        <p className="mb-2 text-sm font-semibold text-gray-700">Quantity</p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex items-center rounded-xl border border-gray-200 bg-white">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(product.minQty || 1, q - (product.minQty >= 50 ? 25 : 1)))}
              className="p-3 text-gray-600 hover:text-brand-600"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={product.minQty || 1}
              max={maxQty ?? undefined}
              value={qty}
              onChange={(e) => {
                const v = Math.max(product.minQty || 1, Number(e.target.value) || 1);
                setQty(maxQty ? Math.min(v, maxQty) : v);
              }}
              className="w-20 border-x border-gray-200 py-2 text-center text-sm font-bold focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQty((q) => {
                const next = q + (product.minQty >= 50 ? 25 : 1);
                return maxQty ? Math.min(next, maxQty) : next;
              })}
              className="p-3 text-gray-600 hover:text-brand-600"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {product.priceType !== "REQUEST" && (
            <div className="text-sm text-gray-600">
              Est. total:{" "}
              <span className="font-bold text-gray-900">{formatPrice(product.price * qty, s.currency)}</span>
            </div>
          )}
        </div>
      </div>

      {orderable ? (
        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <button type="button" onClick={() => add(buildItem())} className="btn-outline py-3">
            <ShoppingCart className="h-5 w-5" /> Add to Cart
          </button>
          <button type="button" onClick={onOrderNow} className="btn-primary py-3">
            <Zap className="h-5 w-5" /> Order Now
          </button>
          <a href={whatsappLink(s.whatsapp, waText)} target="_blank" rel="noreferrer" className="btn-wa py-3 sm:col-span-2">
            <WhatsAppIcon className="h-5 w-5" /> Order / Enquire on WhatsApp
          </a>
        </div>
      ) : (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">This item is currently out of stock. Message us on WhatsApp to ask about restock or custom printing.</p>
          <a href={whatsappLink(s.whatsapp, waText)} target="_blank" rel="noreferrer" className="btn-wa mt-3">
            <WhatsAppIcon className="h-5 w-5" /> Contact on WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}

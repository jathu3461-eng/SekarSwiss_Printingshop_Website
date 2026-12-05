"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Zap } from "lucide-react";
import type { ProductCardData } from "@/lib/queries";
import { isOrderable, priceLabel, whatsappLink } from "@/lib/utils";
import { BUY_NOW_KEY, useCart } from "./CartProvider";
import { useSettings } from "./SettingsProvider";
import { Img } from "@/components/ui/Img";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { WhatsAppIcon } from "@/components/ui/icons";

export function ProductCard({ product }: { product: ProductCardData }) {
  const router = useRouter();
  const { add } = useCart();
  const s = useSettings();
  const mainImg = product.images[0]?.url;
  const orderable = isOrderable(product);

  const waHref = whatsappLink(
    s.whatsapp,
    `Hello ${s.siteName}, I am interested in ${product.name} (${product.code}). Please provide more details.`,
  );

  function addToCart() {
    if (!orderable) return;
    add({
      productId: product.id,
      slug: product.slug,
      code: product.code,
      name: product.name,
      image: mainImg || "",
      price: product.price,
      priceType: product.priceType,
      priceUnit: product.priceUnit,
      minQty: product.minQty,
      maxQty: product.stockMode === "PHYSICAL" ? product.stockQty : null,
      qty: product.minQty,
      options: "",
    });
  }

  function orderNow() {
    if (!orderable) return;
    sessionStorage.setItem(
      BUY_NOW_KEY,
      JSON.stringify([
        {
          key: `${product.id}::`,
          productId: product.id,
          slug: product.slug,
          code: product.code,
          name: product.name,
          image: mainImg || "",
          price: product.price,
          priceType: product.priceType,
          priceUnit: product.priceUnit,
          minQty: product.minQty,
          maxQty: product.stockMode === "PHYSICAL" ? product.stockQty : null,
          qty: product.minQty,
          options: "",
        },
      ]),
    );
    router.push("/order?mode=direct");
  }

  return (
    <Tilt3D intensity={12} className="h-full rounded-2xl">
      <div className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:border-amber-400 hover:shadow-card-hover shine-on-hover">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#fe0000] via-amber-400 to-[#b80000]" />
        <Link href={`/product/${product.slug}`} className="relative block aspect-[670/474] w-full overflow-hidden bg-neutral-950">
          <Img
            src={mainImg}
            alt={product.name}
            className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
          />
          {!orderable ? (
            <span className="badge absolute left-2.5 top-2.5 bg-gray-900/90 text-white">Out of stock</span>
          ) : product.featured ? (
            <span className="badge absolute left-2.5 top-2.5 bg-gradient-to-r from-amber-400 to-amber-500 text-[#3b0008] shadow">
              Featured
            </span>
          ) : null}
        </Link>

        <div className="flex flex-1 flex-col bg-gradient-to-b from-white to-[#fff8f6] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-amber-700">
              {product.subcategory?.name || product.category.name}
            </p>
            <span className="shrink-0 rounded-md bg-brand-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-700">
              {product.code}
            </span>
          </div>
          <Link href={`/product/${product.slug}`} className="mt-1 line-clamp-2 font-semibold text-gray-900 hover:text-brand-600">
            {product.name}
          </Link>
          <div className="mt-2 inline-flex w-fit items-baseline gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1">
            <span className="text-sm font-extrabold text-brand-700">{priceLabel(product, s.currency)}</span>
            {product.priceType !== "REQUEST" && <span className="text-[11px] text-gray-500">{product.priceUnit}</span>}
          </div>
          {product.minQty > 1 && <p className="mt-1 text-[11px] text-gray-500">Min. order: {product.minQty}</p>}

          <div className="mt-auto grid grid-cols-2 gap-1.5 pt-3">
            <button onClick={addToCart} disabled={!orderable} className="btn-outline btn-sm px-2">
              <ShoppingCart className="h-3.5 w-3.5" /> Add
            </button>
            <button onClick={orderNow} disabled={!orderable} className="btn-primary btn-sm px-2">
              <Zap className="h-3.5 w-3.5" /> Order
            </button>
            <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa btn-sm col-span-2">
              <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </div>
        </div>
      </div>
    </Tilt3D>
  );
}

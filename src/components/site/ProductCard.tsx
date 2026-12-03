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
    <Tilt3D intensity={9} className="h-full rounded-2xl">
      <div className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:shadow-card-hover shine-on-hover">
        <Link href={`/product/${product.slug}`} className="relative aspect-square overflow-hidden bg-brand-50">
          <Img
            src={mainImg}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-108"
          />
          {!orderable ? (
            <span className="badge absolute left-2.5 top-2.5 bg-gray-900/85 text-white">Out of stock</span>
          ) : product.featured ? (
            <span className="badge absolute left-2.5 top-2.5 bg-brand-600 text-white shadow">Featured</span>
          ) : null}
          <span className="badge absolute right-2.5 top-2.5 bg-white/90 text-gray-700 backdrop-blur">{product.code}</span>
        </Link>

        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
            {product.subcategory?.name || product.category.name}
          </p>
          <Link href={`/product/${product.slug}`} className="mt-1 line-clamp-2 font-semibold text-gray-900 hover:text-brand-600">
            {product.name}
          </Link>
          <p className="mt-1.5 text-sm font-bold text-brand-600">
            {priceLabel(product, s.currency)}{" "}
            {product.priceType !== "REQUEST" && <span className="text-xs font-normal text-gray-500">{product.priceUnit}</span>}
          </p>
          {product.minQty > 1 && <p className="text-[11px] text-gray-500">Min. order: {product.minQty}</p>}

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

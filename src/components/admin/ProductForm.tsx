"use client";

import { useState } from "react";
import { parseOptions } from "@/lib/utils";

type Cat = {
  id: string;
  name: string;
  subcategories: { id: string; name: string }[];
};

type ProductInit = {
  id?: string;
  name?: string;
  categoryId?: string;
  subcategoryId?: string | null;
  shortDescription?: string;
  description?: string;
  price?: number;
  priceType?: string;
  priceUnit?: string;
  minQty?: number;
  stockMode?: string;
  stockQty?: number;
  lowStockAt?: number;
  available?: boolean;
  published?: boolean;
  featured?: boolean;
  options?: string;
};

export function ProductForm({
  categories,
  product,
  action,
  submitLabel,
}: {
  categories: Cat[];
  product?: ProductInit;
  action: (fd: FormData) => Promise<void>;
  submitLabel: string;
}) {
  const [catId, setCatId] = useState(product?.categoryId || categories[0]?.id || "");
  const [subId, setSubId] = useState(product?.subcategoryId || "");
  const subs = categories.find((c) => c.id === catId)?.subcategories || [];

  const optionsText = product?.options
    ? parseOptions(product.options).map((g) => `${g.name}: ${g.values.join(", ")}`).join("\n")
    : "Paper Finish: 350gsm Matt, 350gsm Glossy\nLanguage: Tamil, English, Tamil + English";

  return (
    <form action={action} className="card space-y-5 p-6">
      {product?.id && <input type="hidden" name="id" value={product.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Product Name *</label>
          <input name="name" required defaultValue={product?.name} className="input" placeholder="e.g. Royal Gold Wedding Card" />
        </div>

        <div>
          <label className="label">Main Category *</label>
          <select
            name="categoryId"
            required
            value={catId}
            onChange={(e) => {
              setCatId(e.target.value);
              setSubId("");
            }}
            className="input"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Subcategory</label>
          <select name="subcategoryId" value={subId} onChange={(e) => setSubId(e.target.value)} className="input">
            <option value="">— None —</option>
            {subs.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Short Description</label>
        <input name="shortDescription" defaultValue={product?.shortDescription} className="input" placeholder="One-line summary shown on cards" />
      </div>

      <div>
        <label className="label">Full Description</label>
        <textarea name="description" rows={4} defaultValue={product?.description} className="input" placeholder="Paper weight, dimensions, envelope, printing details…" />
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="label">Price Type</label>
          <select name="priceType" defaultValue={product?.priceType || "FROM"} className="input">
            <option value="FIXED">Exact Price</option>
            <option value="FROM">From Price</option>
            <option value="REQUEST">Price on Request</option>
          </select>
        </div>
        <div>
          <label className="label">Price</label>
          <input name="price" type="number" step="0.01" min="0" defaultValue={product?.price ?? 0} className="input" />
        </div>
        <div>
          <label className="label">Price Unit</label>
          <input name="priceUnit" defaultValue={product?.priceUnit || "per card"} className="input" placeholder="per card / per piece" />
        </div>
        <div>
          <label className="label">Min. Order Qty</label>
          <input name="minQty" type="number" min="1" defaultValue={product?.minQty ?? 50} className="input" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Stock Mode</label>
          <select name="stockMode" defaultValue={product?.stockMode || "MADE_TO_ORDER"} className="input">
            <option value="MADE_TO_ORDER">Made to Order (always available)</option>
            <option value="PHYSICAL">Physical Stock (track count)</option>
          </select>
        </div>
        <div>
          <label className="label">Stock Quantity</label>
          <input name="stockQty" type="number" min="0" defaultValue={product?.stockQty ?? 100} className="input" />
        </div>
        <div>
          <label className="label">Low Stock Alert At</label>
          <input name="lowStockAt" type="number" min="0" defaultValue={product?.lowStockAt ?? 10} className="input" />
        </div>
      </div>

      <div>
        <label className="label">Customisation Options (one group per line: Name: Value1, Value2)</label>
        <textarea name="optionsText" rows={3} defaultValue={optionsText} className="input font-mono text-xs" />
      </div>

      <div>
        <label className="label">Upload Product Images (select multiple at once)</label>
        <input name="images" type="file" multiple accept="image/*" className="input py-2 text-xs" />
        <p className="mt-1 text-xs text-gray-500">You can upload front, back, inside spread, envelope and close-up photos.</p>
      </div>

      <div className="flex flex-wrap gap-6 pt-1 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="available" defaultChecked={product?.available ?? true} /> Available for Ordering</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={product?.published ?? true} /> Published on Website</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} /> Featured on Homepage</label>
      </div>

      <button className="btn-primary">{submitLabel}</button>
    </form>
  );
}

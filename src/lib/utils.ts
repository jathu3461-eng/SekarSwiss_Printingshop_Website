import clsx, { type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
}

export function formatPrice(amount: number, currency = "CHF") {
  const n = Number.isInteger(amount)
    ? amount.toLocaleString("en-US")
    : amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${currency} ${n}`;
}

export type PriceInfo = { price: number; priceType: string; priceUnit?: string };

export function priceLabel(p: PriceInfo, currency = "CHF") {
  if (p.priceType === "REQUEST") return "Price on request";
  const base = formatPrice(p.price, currency);
  return p.priceType === "FROM" ? `From ${base}` : base;
}

export function formatDate(d: Date | string | null | undefined, withTime = false) {
  if (!d) return "-";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function waNumber(raw: string) {
  return raw.replace(/[^0-9]/g, "");
}

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${waNumber(number)}?text=${encodeURIComponent(message)}`;
}

export function parseOptions(json: string): { name: string; values: string[] }[] {
  try {
    const v = JSON.parse(json || "[]");
    if (!Array.isArray(v)) return [];
    return v
      .filter((o) => o && typeof o.name === "string" && Array.isArray(o.values))
      .map((o) => ({ name: String(o.name), values: o.values.map(String).filter(Boolean) }));
  } catch {
    return [];
  }
}

export function isOrderable(p: { available: boolean; published: boolean; stockMode: string; stockQty: number }) {
  if (!p.published || !p.available) return false;
  if (p.stockMode === "PHYSICAL" && p.stockQty <= 0) return false;
  return true;
}

export const ORDER_STATUSES = [
  { value: "NEW", label: "New", color: "bg-blue-100 text-blue-700" },
  { value: "CONFIRMED", label: "Confirmed", color: "bg-indigo-100 text-indigo-700" },
  { value: "DESIGN", label: "Design / Proof", color: "bg-purple-100 text-purple-700" },
  { value: "PRINTING", label: "Printing", color: "bg-amber-100 text-amber-700" },
  { value: "READY", label: "Ready", color: "bg-teal-100 text-teal-700" },
  { value: "COMPLETED", label: "Completed", color: "bg-green-100 text-green-700" },
  { value: "CANCELLED", label: "Cancelled", color: "bg-gray-200 text-gray-600" },
] as const;

export function statusInfo(status: string) {
  return ORDER_STATUSES.find((s) => s.value === status) ?? ORDER_STATUSES[0];
}

export const PLACEHOLDER_IMG = "/images/placeholder.svg";

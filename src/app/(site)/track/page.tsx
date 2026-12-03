"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Search } from "lucide-react";
import { useSettings } from "@/components/site/SettingsProvider";
import { ORDER_STATUSES, formatDate, formatPrice, statusInfo } from "@/lib/utils";

type TrackResult = {
  orderNo: string;
  name: string;
  status: string;
  estTotal: number;
  createdAt: string;
  requiredDate: string | null;
  items: { id: string; nameSnapshot: string; qty: number; options: string }[];
  history: { id: string; status: string; note: string; createdAt: string }[];
};

function TrackContent() {
  const sp = useSearchParams();
  const s = useSettings();
  const [orderNo, setOrderNo] = useState(sp.get("order") || "");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [data, setData] = useState<TrackResult | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    setData(null);
    try {
      const res = await fetch(`/api/orders/track?orderNo=${encodeURIComponent(orderNo.trim())}&phone=${encodeURIComponent(phone.trim())}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Order not found.");
      setData(json);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not look up order.");
    } finally {
      setLoading(false);
    }
  }

  const steps = ORDER_STATUSES.filter((st) => st.value !== "CANCELLED");
  const activeStep = data ? steps.findIndex((st) => st.value === data.status) : -1;

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="section-title">Track Your Order</h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          Enter your order reference (e.g. <b>SS-ORD-2026-0001</b>) and the phone number used when ordering.
        </p>

        <form onSubmit={onSubmit} className="card mt-8 grid gap-4 p-6 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="label">Order Reference *</label>
            <input required value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className="input" placeholder="SS-ORD-2026-0001" />
          </div>
          <div className="sm:col-span-5">
            <label className="label">Phone Number *</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="+41 79 …" />
          </div>
          <div className="flex items-end sm:col-span-2">
            <button disabled={loading} className="btn-primary w-full py-2.5">
              <Search className="h-4 w-4" />
            </button>
          </div>
          {err && <p className="sm:col-span-12 text-sm text-red-600">{err}</p>}
        </form>

        {data && (
          <div className="card mt-6 space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
              <div>
                <p className="font-mono text-lg font-bold text-brand-600">{data.orderNo}</p>
                <p className="text-xs text-gray-500">Customer: {data.name} · Placed {formatDate(data.createdAt)}</p>
              </div>
              <span className={`badge ${statusInfo(data.status).color}`}>{statusInfo(data.status).label}</span>
            </div>

            {data.status !== "CANCELLED" && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {steps.map((st, idx) => {
                  const done = idx <= activeStep;
                  return (
                    <div key={st.value} className="text-center">
                      <div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${done ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-400"}`}>
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <p className={`mt-1 text-[11px] font-medium ${done ? "text-gray-900" : "text-gray-400"}`}>{st.label}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div>
              <h2 className="font-semibold text-gray-900">Items ({formatPrice(data.estTotal, s.currency)} est.)</h2>
              <ul className="mt-2 space-y-1 text-sm text-gray-600">
                {data.items.map((i) => (
                  <li key={i.id}>• {i.nameSnapshot} × <b>{i.qty}</b> {i.options ? `(${i.options})` : ""}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">Status History</h2>
              <div className="mt-2 space-y-2 border-l-2 border-brand-200 pl-4">
                {data.history.map((h) => (
                  <div key={h.id} className="text-sm">
                    <span className="font-semibold">{statusInfo(h.status).label}</span>
                    <span className="ml-2 text-xs text-gray-400">{formatDate(h.createdAt, true)}</span>
                    {h.note && <p className="text-xs text-gray-600">{h.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-gray-500">Loading…</div>}>
      <TrackContent />
    </Suspense>
  );
}

"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function QuoteForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/quotes", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send request.");
      setDone(true);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to send.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
        <h3 className="mt-2 font-bold text-green-900">Quote Request Sent!</h3>
        <p className="mt-1 text-sm text-green-800">Thank you. Our team will get back to you shortly.</p>
        <button onClick={() => setDone(false)} className="btn-outline btn-sm mt-4">
          Send Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hidden" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Full Name *</label>
          <input name="name" required className="input" placeholder="Your name" />
        </div>
        <div>
          <label className="label">Phone / WhatsApp *</label>
          <input name="phone" required className="input" placeholder="+41 79 …" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Email *</label>
          <input name="email" type="email" required className="input" placeholder="you@example.com" />
        </div>
        <div>
          <label className="label">Subject / Product</label>
          <input name="subject" defaultValue={defaultSubject} className="input" placeholder="e.g. 200 Wedding Cards" />
        </div>
      </div>
      <div>
        <label className="label">Details &amp; Quantity *</label>
        <textarea name="message" required rows={4} className="input" placeholder="Tell us what you need printed, quantity, preferred date…" />
      </div>
      <div>
        <label className="label">Reference Image / Logo (optional, max 10 MB)</label>
        <input name="file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="input py-2 text-xs" />
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={loading} className="btn-primary w-full sm:w-auto">
        <Send className="h-4 w-4" /> {loading ? "Sending…" : "Send Quote Request"}
      </button>
    </form>
  );
}

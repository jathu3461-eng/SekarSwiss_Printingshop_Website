"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Img } from "@/components/ui/Img";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");
      window.location.href = "/admin";
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-blush p-4">
      <div className="card w-full max-w-md p-8">
        <div className="text-center">
          <Img src="/images/brand/logo-full.jpg" alt="SEKAR SWISS" className="mx-auto h-16 w-auto" />
          <div className="mx-auto mt-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-3 font-serif text-2xl font-extrabold text-gray-900">Admin Portal</h1>
          <p className="mt-1 text-xs text-gray-500">Sign in to manage categories, products, stock &amp; orders.</p>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="admin2026@gmail.com"
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="••••••••"
            />
          </div>
          {err && <div className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{err}</div>}
          <button disabled={loading} className="btn-primary w-full py-3">
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-gray-500 hover:text-brand-600">
            ← Back to Customer Website
          </Link>
        </div>
      </div>
    </div>
  );
}

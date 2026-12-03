"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Boxes,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingBag,
  X,
} from "lucide-react";
import { Img } from "@/components/ui/Img";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/stock", label: "Stock & Prices", icon: Boxes },
  { href: "/admin/quotes", label: "Quotations", icon: MessageSquareQuote },
  { href: "/admin/content", label: "Slider, Offers & Gallery", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ adminEmail, children }: { adminEmail: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-gray-100 p-4">
        <Link href="/admin" onClick={() => setOpen(false)}>
          <Img src="/images/brand/logo-full.jpg" alt="SEKAR SWISS" className="h-12 w-auto" />
        </Link>
        <p className="mt-2 truncate text-xs text-gray-500">{adminEmail}</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active ? "bg-brand-600 text-white shadow-sm" : "text-gray-700 hover:bg-brand-50 hover:text-brand-600",
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-gray-100 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100">
          <ExternalLink className="h-4 w-4" /> View Website
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-gray-200 lg:block no-print">{sidebar}</aside>

      {/* Mobile topbar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden no-print">
        <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-gray-100" aria-label="Menu">
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-serif text-base font-bold text-brand-600">SEKAR SWISS Admin</span>
        <Link href="/" target="_blank" className="rounded-lg p-2 text-gray-600 hover:bg-gray-100" aria-label="View site">
          <ExternalLink className="h-5 w-5" />
        </Link>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72 shadow-2xl">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 rounded-full p-2 hover:bg-gray-100" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}

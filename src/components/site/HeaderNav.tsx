"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Menu, Search, ShoppingCart, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { Img } from "@/components/ui/Img";
import { cn } from "@/lib/utils";

type NavCat = { name: string; slug: string; image: string; subs: { name: string; slug: string }[] };

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products", mega: true },
  { href: "/about", label: "About Us" },
  { href: "/gallery", label: "Gallery" },
  { href: "/offers", label: "Offers" },
  { href: "/contact", label: "Contact" },
];

export function HeaderNav({ categories }: { categories: NavCat[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/products" && (pathname.startsWith("/category") || pathname.startsWith("/product")));

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <div className={cn("border-b border-amber-200/60 bg-[#fff9f7]/95 backdrop-blur transition-shadow", scrolled && "shadow-lg shadow-brand-900/10")}>
      <div className="container-x flex h-14 items-center justify-between gap-2 sm:h-20 sm:gap-3">
        <Link href="/" className="flex shrink-0 items-center" aria-label="SEKAR SWISS home">
          <Img
            src="/images/brand/logo-full.jpg"
            alt="SEKAR SWISS – Sekar Offset Printers"
            loading="eager"
            className="h-10 w-auto mix-blend-multiply sm:h-16"
          />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) =>
            l.mega ? (
              <div key={l.href} className="group relative">
                <Link
                  href={l.href}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition",
                    isActive(l.href) ? "bg-brand-600 text-white" : "text-gray-800 hover:text-brand-600",
                  )}
                >
                  {l.label} <ChevronDown className="h-4 w-4 transition group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute left-1/2 top-full z-50 w-[min(860px,90vw)] -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl">
                    {categories.map((c) => (
                      <div key={c.slug} className="rounded-xl p-3 hover:bg-brand-50">
                        <Link href={`/category/${c.slug}`} className="flex items-center gap-3">
                          <Img src={c.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                          <span className="font-semibold text-gray-900 hover:text-brand-600">{c.name}</span>
                        </Link>
                        {c.subs.length > 0 && (
                          <ul className="mt-2 space-y-1 pl-[52px]">
                            {c.subs.slice(0, 6).map((s) => (
                              <li key={s.slug}>
                                <Link
                                  href={`/category/${c.slug}/${s.slug}`}
                                  className="text-sm text-gray-600 hover:text-brand-600"
                                >
                                  {s.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                    <Link href="/products" className="col-span-3 mt-1 text-center text-sm font-semibold text-brand-600 hover:underline">
                      View all products →
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition",
                  isActive(l.href) ? "bg-brand-600 text-white" : "text-gray-800 hover:text-brand-600",
                )}
              >
                {l.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-full p-2.5 text-gray-700 hover:bg-brand-50 hover:text-brand-600"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>
          <Link href="/cart" className="relative rounded-full p-2.5 text-gray-700 hover:bg-brand-50 hover:text-brand-600" aria-label="Cart">
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
              {ready ? count : 0}
            </span>
          </Link>
          <button
            onClick={() => setOpen(true)}
            className="rounded-full p-2.5 text-gray-700 hover:bg-brand-50 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-gray-100 bg-white">
          <form onSubmit={submitSearch} className="container-x flex gap-2 py-3">
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search invitation cards, flyers, gift bags…"
              className="input"
            />
            <button className="btn-primary">Search</button>
          </form>
        </div>
      )}

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible")}>
        <div
          className={cn("absolute inset-0 bg-black/40 transition-opacity", open ? "opacity-100" : "opacity-0")}
          onClick={() => setOpen(false)}
        />
        <aside
          className={cn(
            "absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b p-4">
            <Img src="/images/brand/logo-full.jpg" alt="SEKAR SWISS" className="h-12 w-auto mix-blend-multiply" />
            <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-gray-100" aria-label="Close menu">
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto p-3">
            {LINKS.map((l) => (
              <div key={l.href}>
                <div className="flex items-center">
                  <Link
                    href={l.href}
                    className={cn(
                      "flex-1 rounded-xl px-4 py-3 font-medium",
                      isActive(l.href) ? "bg-brand-50 text-brand-600" : "text-gray-800",
                    )}
                  >
                    {l.label}
                  </Link>
                  {l.mega && (
                    <button
                      onClick={() => setExpanded(expanded === "products" ? null : "products")}
                      className="rounded-xl p-3 text-gray-600"
                      aria-label="Show categories"
                    >
                      <ChevronDown className={cn("h-5 w-5 transition", expanded === "products" && "rotate-180")} />
                    </button>
                  )}
                </div>
                {l.mega && expanded === "products" && (
                  <div className="mb-2 ml-4 border-l-2 border-brand-100 pl-2">
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/category/${c.slug}`}
                        className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-brand-50"
                      >
                        {c.name} <ChevronRight className="h-4 w-4 text-gray-400" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link href="/track" className="block rounded-xl px-4 py-3 font-medium text-gray-800">
              Track Order
            </Link>
          </nav>
          <div className="border-t p-4">
            <Link href="/contact" className="btn-primary w-full">
              Request a Quote
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

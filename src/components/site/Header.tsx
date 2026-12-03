import Link from "next/link";
import { Mail, Phone, PackageSearch } from "lucide-react";
import { getNavCategories } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { HeaderNav } from "./HeaderNav";

export async function Header() {
  const [cats, s] = await Promise.all([getNavCategories(), getSettings()]);
  const navCats = cats.map((c) => ({
    name: c.name,
    slug: c.slug,
    image: c.image,
    subs: c.subcategories.map((sc) => ({ name: sc.name, slug: sc.slug })),
  }));

  return (
    <header className="sticky top-0 z-40 no-print">
      <div className="border-b border-amber-300/30 bg-gradient-to-r from-[#8a0000] via-[#e00000] to-[#b80000] text-white">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-4 sm:gap-6">
            <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 hover:opacity-80">
              <Phone className="h-3.5 w-3.5" /> <span>{s.phone}</span>
            </a>
            <a href={`mailto:${s.email}`} className="hidden items-center gap-1.5 hover:opacity-80 sm:flex">
              <Mail className="h-3.5 w-3.5" /> <span>{s.email}</span>
            </a>
          </div>
          <Link href="/track" className="flex items-center gap-1.5 hover:opacity-80">
            <PackageSearch className="h-3.5 w-3.5" /> Track Order
          </Link>
        </div>
      </div>
      <HeaderNav categories={navCats} />
    </header>
  );
}

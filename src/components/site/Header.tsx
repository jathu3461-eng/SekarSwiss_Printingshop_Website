import Link from "next/link";
import { Mail, Phone, PackageSearch } from "lucide-react";
import { getNavCategories } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/ui/icons";
import { HeaderNav } from "./HeaderNav";

export async function Header() {
  const [cats, s] = await Promise.all([getNavCategories(), getSettings()]);
  const navCats = cats.map((c) => ({
    name: c.name,
    slug: c.slug,
    image: c.image,
    subs: c.subcategories.map((sc) => ({ name: sc.name, slug: sc.slug })),
  }));
  const telHref = `tel:+41${s.telephone.replace(/\D/g, "").replace(/^0/, "")}`;
  const waHref = whatsappLink(s.whatsapp, `Hello ${s.siteName}, I would like to enquire about printing.`);

  return (
    <header className="sticky top-0 z-40 no-print">
      <div className="border-b border-amber-300/30 bg-gradient-to-r from-[#8a0000] via-[#e00000] to-[#b80000] text-white">
        <div className="container-x flex h-9 items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-3 sm:gap-5">
            <a href={telHref} className="flex items-center gap-1.5 hover:opacity-80">
              <Phone className="h-3.5 w-3.5" /> <span>{s.telephone}</span>
            </a>
            <a href={waHref} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:opacity-80">
              <WhatsAppIcon className="h-3.5 w-3.5 text-[#4ade80]" /> <span className="hidden xs:inline sm:inline">079 524 95 85</span>
            </a>
            <a href={`mailto:${s.email}`} className="hidden items-center gap-1.5 hover:opacity-80 md:flex">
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

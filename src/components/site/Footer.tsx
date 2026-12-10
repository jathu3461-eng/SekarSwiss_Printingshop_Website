import Link from "next/link";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { getNavCategories } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";
import { Img } from "@/components/ui/Img";
import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsAppIcon, YoutubeIcon } from "@/components/ui/icons";

export async function Footer() {
  const [cats, s] = await Promise.all([getNavCategories(), getSettings()]);
  const waHref = whatsappLink(s.whatsapp, `Hello ${s.siteName}, I would like to enquire about printing.`);
  const telHref = `tel:+41${s.telephone.replace(/\D/g, "").replace(/^0/, "")}`;

  return (
    <footer className="mt-16 bg-gradient-to-b from-brand-800 to-brand-900 text-white no-print">
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="inline-block rounded-xl bg-white p-2.5 shadow">
            <Img src="/images/brand/logo-full.jpg" alt="SEKAR SWISS" className="h-14 w-auto" />
          </div>
          <p className="mt-4 text-sm text-brand-100/90">{s.tagline}</p>
          <p className="mt-2 text-xs text-brand-200/80">{s.openingHours}</p>
          <div className="mt-4 inline-flex items-center gap-3 rounded-2xl border border-amber-300/40 bg-white/10 p-2.5 backdrop-blur-sm">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-1 shadow">
              <Img src="/images/brand/sekar-swiss-qr.png" alt="Scan to open SEKAR SWISS website" className="h-full w-full object-contain" />
            </div>
            <div className="pr-1">
              <p className="text-xs font-bold text-amber-200">Scan to Visit</p>
              <p className="mt-0.5 text-[11px] leading-snug text-brand-100/85">Open our online print shop on your phone</p>
              <a
                href="/images/brand/sekar-swiss-qr.png"
                download="sekar-swiss-website-qr.png"
                className="mt-1.5 inline-block text-[11px] font-semibold text-amber-300 underline underline-offset-2 hover:text-white"
              >
                Download QR
              </a>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-base font-bold">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm text-brand-100">
            {[
              ["Home", "/"],
              ["Products", "/products"],
              ["Track Order", "/track"],
              ["About Us", "/about"],
              ["Gallery", "/gallery"],
              ["Offers", "/offers"],
              ["Contact Us", "/contact"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="hover:text-white hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold">Our Services</h3>
          <ul className="mt-3 space-y-2 text-sm text-brand-100">
            {cats.map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="hover:text-white hover:underline">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold">Contact Us</h3>
          <ul className="mt-3 space-y-2.5 text-sm text-brand-100">
            <li>
              <a href={telHref} className="flex items-center gap-2 hover:text-white hover:underline">
                <Phone className="h-4 w-4 shrink-0 text-amber-300" /> {s.telephone}
              </a>
            </li>
            <li>
              <a href={waHref} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white hover:underline">
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#4ade80]" /> 079 524 95 85 (WhatsApp)
              </a>
            </li>
            <li>
              <a href={`mailto:${s.email}`} className="flex items-center gap-2 hover:text-white hover:underline">
                <Mail className="h-4 w-4 shrink-0 text-amber-300" /> {s.email}
              </a>
            </li>
            {s.instagram && (
              <li>
                <a href={s.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white hover:underline">
                  <InstagramIcon className="h-4 w-4 shrink-0 text-amber-300" /> Instagram: sekarswiss
                </a>
              </li>
            )}
            {s.facebook && (
              <li>
                <a href={s.facebook} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white hover:underline">
                  <FacebookIcon className="h-4 w-4 shrink-0 text-amber-300" /> Facebook: sekar offset printers
                </a>
              </li>
            )}
            {s.tiktok && (
              <li>
                <a href={s.tiktok} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white hover:underline">
                  <TiktokIcon className="h-4 w-4 shrink-0 text-amber-300" /> TikTok: @sekar.tamil.print
                </a>
              </li>
            )}
            {s.website && (
              <li>
                <Link href="/" className="flex items-center gap-2 hover:text-white hover:underline">
                  <Globe className="h-4 w-4 shrink-0 text-amber-300" /> {s.website}
                </Link>
              </li>
            )}
            <li>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-2 hover:text-white hover:underline"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> {s.address}
              </a>
            </li>
          </ul>
          <h4 className="mt-5 text-sm font-semibold">Follow Us</h4>
          <div className="mt-2.5 flex items-center gap-2.5">
            {s.facebook && (
              <a href={s.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="rounded-full bg-[#1877F2] p-2 hover:scale-110 transition">
                <FacebookIcon className="h-4 w-4" />
              </a>
            )}
            {s.instagram && (
              <a href={s.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] p-2 hover:scale-110 transition">
                <InstagramIcon className="h-4 w-4" />
              </a>
            )}
            {s.youtube && (
              <a href={s.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" className="rounded-full bg-[#FF0000] p-2 hover:scale-110 transition">
                <YoutubeIcon className="h-4 w-4" />
              </a>
            )}
            {s.tiktok && (
              <a href={s.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok" className="rounded-full bg-black p-2 hover:scale-110 transition">
                <TiktokIcon className="h-4 w-4" />
              </a>
            )}
            <a href={waHref} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="rounded-full bg-[#25D366] p-2 hover:scale-110 transition">
              <WhatsAppIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 bg-black/15">
        <div className="container-x flex flex-col gap-2 py-4 text-xs text-brand-100/90 lg:flex-row lg:items-center lg:justify-between">
          <div className="font-semibold text-amber-200">
            Bank Transfer · {s.bankHolder}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{s.bankName}, {s.bankBranch}</span>
            <span>A/C No: <b className="font-mono text-white">{s.bankAccount}</b></span>
            <span>SWIFT: <b className="font-mono text-white">{s.bankSwift}</b></span>
            <span>IBAN: <b className="font-mono text-white">{s.bankIban}</b></span>
            <a href={`mailto:${s.email}`} className="underline hover:text-white">{s.email}</a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-4 text-xs text-brand-200 sm:flex-row">
          <p>© {new Date().getFullYear()} {s.siteName}. All Rights Reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <span>|</span>
            <Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

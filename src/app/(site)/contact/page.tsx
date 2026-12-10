import Link from "next/link";
import { Clock, ExternalLink, Globe, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { BankInfoCard } from "@/components/site/BankInfoCard";
import { QuoteForm } from "@/components/site/QuoteForm";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";

export const metadata = { title: "Contact & Request Quote" };
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const s = await getSettings();
  const waHref = whatsappLink(s.whatsapp, `Hello ${s.siteName}, I would like to request a printing quote.`);
  const telHref = `tel:+41${s.telephone.replace(/\D/g, "").replace(/^0/, "")}`;
  const encodedAddress = encodeURIComponent(s.address);
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
  const embedSrc = s.mapEmbed || `https://www.google.com/maps?q=${encodedAddress}&output=embed`;

  return (
    <div>
      <section className="bg-gradient-to-r from-[#7a0000] via-[#e00000] to-[#990000] py-12 text-white">
        <div className="container-x text-center animate-fade-up">
          <span className="badge bg-amber-300 text-[#3b0008]">Get In Touch</span>
          <h1 className="mt-2 font-serif text-3xl font-extrabold sm:text-4xl">Contact &amp; Request a Quote</h1>
          <p className="mt-2 text-sm text-rose-100">Have a question or custom print request? Reach out to us anytime.</p>
        </div>
      </section>

      <div className="container-x py-10">
        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal3D className="space-y-4 lg:col-span-5">
            <Tilt3D intensity={8} className="rounded-2xl">
              <div className="card space-y-4 border-amber-400/50 bg-gradient-to-br from-[#1b0804] via-[#4a0404] to-[#8a0000] p-6 text-white shine-on-hover">
                <div className="border-b border-amber-300/35 pb-3">
                  <h2 className="font-serif text-2xl font-extrabold tracking-wide text-amber-300">SEKAR SWISS</h2>
                  <p className="text-xs text-amber-100/80">Tap any item below to call, message, or open our page</p>
                </div>
                <div className="space-y-3 text-sm text-rose-50">
                  <a href={telHref} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 transition hover:bg-white/15 hover:text-amber-200">
                    <Phone className="h-5 w-5 shrink-0 text-amber-300" />
                    <span>
                      <b className="font-semibold text-white">{s.telephone}</b>
                      <span className="ml-2 text-xs text-amber-200/80">(Tap to Call)</span>
                    </span>
                  </a>
                  <a href={waHref} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 transition hover:bg-white/15 hover:text-amber-200">
                    <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#4ade80]" />
                    <span>
                      <b className="font-semibold text-white">079 524 95 85</b>
                      <span className="ml-2 text-xs text-emerald-300/90">(WhatsApp)</span>
                    </span>
                  </a>
                  <a href={`mailto:${s.email}`} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 transition hover:bg-white/15 hover:text-amber-200">
                    <Mail className="h-5 w-5 shrink-0 text-amber-300" />
                    <span className="break-all">{s.email}</span>
                  </a>
                  {s.instagram && (
                    <a href={s.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 transition hover:bg-white/15 hover:text-amber-200">
                      <InstagramIcon className="h-5 w-5 shrink-0 text-amber-300" />
                      <span>Instagram: <b className="text-white">sekarswiss</b></span>
                    </a>
                  )}
                  {s.facebook && (
                    <a href={s.facebook} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 transition hover:bg-white/15 hover:text-amber-200">
                      <FacebookIcon className="h-5 w-5 shrink-0 text-amber-300" />
                      <span>Facebook: <b className="text-white">sekar offset printers</b></span>
                    </a>
                  )}
                  {s.tiktok && (
                    <a href={s.tiktok} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 transition hover:bg-white/15 hover:text-amber-200">
                      <TiktokIcon className="h-5 w-5 shrink-0 text-amber-300" />
                      <span>TikTok: <b className="text-white">@sekar.tamil.print</b></span>
                    </a>
                  )}
                  {s.website && (
                    <Link href="/" className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 transition hover:bg-white/15 hover:text-amber-200">
                      <Globe className="h-5 w-5 shrink-0 text-amber-300" />
                      <span className="underline decoration-amber-300/60 underline-offset-2">{s.website}</span>
                    </Link>
                  )}
                  <a href={mapsSearchUrl} target="_blank" rel="noreferrer" className="flex items-start gap-3 rounded-xl bg-white/5 px-3 py-2 transition hover:bg-white/15 hover:text-amber-200">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                    <span className="underline decoration-amber-300/60 underline-offset-2">{s.address}</span>
                  </a>
                  <div className="flex items-center gap-3 px-3 py-1 text-xs text-amber-100/80">
                    <Clock className="h-4 w-4 shrink-0 text-amber-300" /> {s.openingHours}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <a href={telHref} className="btn-gold w-full text-xs sm:text-sm">
                    <Phone className="h-4 w-4" /> Call Now
                  </a>
                  <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa w-full text-xs sm:text-sm">
                    <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                  </a>
                </div>
                <div className="flex items-center gap-3.5 rounded-2xl border border-amber-300/35 bg-black/25 p-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-1 shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/brand/sekar-swiss-qr.png"
                      alt="Scan to open SEKAR SWISS website"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Website QR Code</p>
                    <p className="mt-0.5 text-xs text-rose-100/90">Scan with any phone camera to open SEKAR SWISS instantly.</p>
                    <a
                      href="/images/brand/sekar-swiss-qr.png"
                      download="sekar-swiss-website-qr.png"
                      className="mt-1.5 inline-block text-xs font-semibold text-amber-200 underline underline-offset-2 hover:text-white"
                    >
                      Download Print-Ready QR
                    </a>
                  </div>
                </div>
              </div>
            </Tilt3D>

            <Tilt3D intensity={6} className="rounded-2xl">
              <BankInfoCard bank={s} />
            </Tilt3D>
          </Reveal3D>

          <Reveal3D delay={90} className="card p-6 lg:col-span-7">
            <h2 className="mb-4 font-serif text-xl font-bold text-gray-900">Send a Quote Request</h2>
            <QuoteForm />
          </Reveal3D>
        </div>

        {/* Live Shop Location Map */}
        <Reveal3D delay={120} className="mt-10">
          <div className="card overflow-hidden border-amber-200/80 shadow-card">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#fe0000] via-amber-400 to-[#b80000]" />
            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 bg-gradient-to-r from-[#fff8f6] to-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#fe0000] to-[#990000] text-white shadow">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700">Visit Our Print Studio</p>
                  <h2 className="font-serif text-xl font-extrabold text-gray-900 sm:text-2xl">Find SEKAR SWISS</h2>
                  <p className="mt-0.5 text-sm text-gray-600">{s.address}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a href={mapsDirectionsUrl} target="_blank" rel="noreferrer" className="btn-primary btn-sm">
                  <Navigation className="h-4 w-4" /> Get Directions
                </a>
                <a href={mapsSearchUrl} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
                  <ExternalLink className="h-4 w-4" /> Open in Google Maps
                </a>
              </div>
            </div>
            <div className="relative w-full bg-gray-100">
              <iframe
                title="SEKAR SWISS Live Location Map"
                src={embedSrc}
                className="h-[360px] w-full border-0 sm:h-[440px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </Reveal3D>
      </div>
    </div>
  );
}

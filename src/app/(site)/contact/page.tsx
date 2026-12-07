import { Clock, ExternalLink, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { BankInfoCard } from "@/components/site/BankInfoCard";
import { QuoteForm } from "@/components/site/QuoteForm";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { WhatsAppIcon } from "@/components/ui/icons";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";

export const metadata = { title: "Contact & Request Quote" };
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const s = await getSettings();
  const waHref = whatsappLink(s.whatsapp, `Hello ${s.siteName}, I would like to request a printing quote.`);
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
              <div className="card space-y-4 bg-gradient-to-br from-[#8a0000] to-[#e00000] p-6 text-white shine-on-hover">
                <h2 className="font-serif text-xl font-bold text-amber-200">SEKAR SWISS</h2>
                <div className="space-y-3 text-sm text-rose-100">
                  <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-white">
                    <Phone className="h-5 w-5 text-amber-300" /> {s.phone}
                  </a>
                  <a href={`mailto:${s.email}`} className="flex items-center gap-3 hover:text-white">
                    <Mail className="h-5 w-5 text-amber-300" /> {s.email}
                  </a>
                  <a href={mapsSearchUrl} target="_blank" rel="noreferrer" className="flex items-start gap-3 hover:text-white">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                    <span className="underline decoration-amber-300/60 underline-offset-2">{s.address}</span>
                  </a>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-amber-300" /> {s.openingHours}
                  </div>
                </div>
                <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa w-full">
                  <WhatsAppIcon className="h-5 w-5" /> Message Us on WhatsApp
                </a>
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

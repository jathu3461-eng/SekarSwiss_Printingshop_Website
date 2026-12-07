import { Clock, Mail, MapPin, Phone } from "lucide-react";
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
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" /> {s.address}
                  </div>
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
      </div>
    </div>
  );
}

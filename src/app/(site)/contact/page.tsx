import { Clock, Mail, MapPin, Phone } from "lucide-react";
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
    <div className="container-x py-10">
      <Reveal3D>
        <div className="text-center">
          <h1 className="section-title">Contact &amp; Request a Quote</h1>
          <p className="mt-2 text-sm text-gray-600">Have a question or custom print request? Reach out to us anytime.</p>
        </div>
      </Reveal3D>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <Reveal3D className="space-y-4 lg:col-span-5">
          <Tilt3D intensity={7} className="rounded-2xl">
            <div className="card space-y-4 p-6 shine-on-hover">
              <h2 className="font-serif text-xl font-bold text-gray-900">SEKAR SWISS</h2>
              <div className="space-y-3 text-sm text-gray-700">
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-brand-600">
                  <Phone className="h-5 w-5 text-brand-600" /> {s.phone}
                </a>
                <a href={`mailto:${s.email}`} className="flex items-center gap-3 hover:text-brand-600">
                  <Mail className="h-5 w-5 text-brand-600" /> {s.email}
                </a>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" /> {s.address}
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-brand-600" /> {s.openingHours}
                </div>
              </div>
              <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa w-full">
                <WhatsAppIcon className="h-5 w-5" /> Message Us on WhatsApp
              </a>
            </div>
          </Tilt3D>
        </Reveal3D>

        <Reveal3D delay={90} className="card p-6 lg:col-span-7">
          <h2 className="mb-4 font-serif text-xl font-bold text-gray-900">Send a Quote Request</h2>
          <QuoteForm />
        </Reveal3D>
      </div>
    </div>
  );
}

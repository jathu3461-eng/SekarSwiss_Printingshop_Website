import Link from "next/link";
import { ArrowRight, Award, CheckCircle2 } from "lucide-react";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "About Us" };
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const s = await getSettings();

  return (
    <div className="container-x py-10">
      <Reveal3D>
        <div className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-[#36000d] via-[#800020] to-[#4d0013] p-6 text-white shadow-2xl sm:p-10 lg:grid-cols-12">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />
          <div className="relative lg:col-span-7">
            <span className="badge bg-amber-300 text-[#3b0008]">About SEKAR SWISS</span>
            <h1 className="mt-3 font-serif text-3xl font-extrabold sm:text-4xl">{s.aboutTitle}</h1>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-rose-100 sm:text-base">{s.aboutText}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="btn-gold shine-on-hover">
                Explore Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn border-2 border-amber-300/60 bg-white/10 text-white hover:bg-white hover:text-brand-700">
                Contact Us
              </Link>
            </div>
          </div>
          <div className="relative lg:col-span-5">
            <Tilt3D intensity={12} className="rounded-2xl">
              <div className="card overflow-hidden border-amber-300 bg-white p-6 text-center text-gray-800 shine-on-hover">
                <Img src="/images/brand/logo-full.jpg" alt="SEKAR SWISS" className="mx-auto max-h-48 w-auto" />
                <p className="mt-4 text-xs font-medium text-gray-500">Sekar Offset Printers (P) Ltd · {s.website}</p>
              </div>
            </Tilt3D>
          </div>
        </div>
      </Reveal3D>

      <div className="mt-12 grid gap-5 sm:grid-cols-3">
        {[
          "Custom Tamil, English, German & French typesetting",
          "High-grade 350gsm boards, gold foil & laser-cut finishes",
          "Dedicated proof review before every print run",
        ].map((point, idx) => (
          <Reveal3D key={point} delay={idx * 80}>
            <Tilt3D intensity={9} className="h-full rounded-2xl">
              <div className="card flex h-full items-start gap-3 p-5 shine-on-hover">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <p className="text-sm font-medium text-gray-800">{point}</p>
              </div>
            </Tilt3D>
          </Reveal3D>
        ))}
      </div>

      <Reveal3D delay={120}>
        <Tilt3D intensity={7} className="mt-12 rounded-3xl">
          <div className="rounded-3xl bg-gradient-to-r from-[#4d0013] via-[#800020] to-[#36000d] p-8 text-center text-white shadow-2xl shine-on-hover">
            <Award className="mx-auto h-10 w-10 text-amber-300 animate-float" />
            <h2 className="mt-2 font-serif text-2xl font-bold">Have a custom printing idea?</h2>
            <p className="mt-1 text-sm text-rose-100">Send us your requirement and we will prepare a quotation.</p>
            <Link href="/contact" className="btn-gold mt-4">Request a Quote</Link>
          </div>
        </Tilt3D>
      </Reveal3D>
    </div>
  );
}

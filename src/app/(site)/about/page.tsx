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
        <div className="grid items-center gap-8 rounded-3xl bg-blush p-6 shadow-card sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="badge bg-brand-600 text-white">About SEKAR SWISS</span>
            <h1 className="mt-3 font-serif text-3xl font-extrabold text-gray-900 sm:text-4xl">{s.aboutTitle}</h1>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gray-700 sm:text-base">{s.aboutText}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary shine-on-hover">
                Explore Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-outline">Contact Us</Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <Tilt3D intensity={10} className="rounded-2xl">
              <div className="card overflow-hidden bg-white p-6 text-center shine-on-hover">
                <Img src="/images/brand/logo-full.jpg" alt="SEKAR SWISS" className="mx-auto max-h-48 w-auto" />
                <p className="mt-4 text-xs text-gray-500">Sekar Offset Printers (P) Ltd · {s.website}</p>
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
            <Tilt3D intensity={8} className="h-full rounded-2xl">
              <div className="card flex h-full items-start gap-3 p-5 shine-on-hover">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <p className="text-sm font-medium text-gray-800">{point}</p>
              </div>
            </Tilt3D>
          </Reveal3D>
        ))}
      </div>

      <Reveal3D delay={120}>
        <Tilt3D intensity={6} className="mt-12 rounded-3xl">
          <div className="rounded-3xl bg-brand-600 p-8 text-center text-white shadow-card shine-on-hover">
            <Award className="mx-auto h-10 w-10 text-brand-200 animate-float" />
            <h2 className="mt-2 font-serif text-2xl font-bold">Have a custom printing idea?</h2>
            <p className="mt-1 text-sm text-brand-100">Send us your requirement and we will prepare a quotation.</p>
            <Link href="/contact" className="btn-light mt-4">Request a Quote</Link>
          </div>
        </Tilt3D>
      </Reveal3D>
    </div>
  );
}

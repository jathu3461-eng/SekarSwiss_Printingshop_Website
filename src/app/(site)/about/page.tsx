import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  Handshake,
  Layers,
  Palette,
  Printer,
  Quote,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { AboutMoments, type Moment } from "@/components/site/AboutMoments";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { getHomeCategories } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const metadata = {
  title: "About Us",
  description:
    "SEKAR SWISS — over 25 years of Tamil & multilingual printing in Switzerland. Honoured as a leading printing house for birthday cards, flyers, Arangetram invitations, banners, books and more.",
};
export const dynamic = "force-dynamic";

const MOMENTS: Moment[] = [
  {
    src: "/images/about/about-stage.jpg",
    title: "Community Celebration",
    caption: "SEKAR SWISS with community leaders and guests on stage",
    shape: "landscape",
  },
  {
    src: "/images/about/about-honour-stage.jpg",
    title: "Honoured on Stage",
    caption: "Receiving the traditional ponnadai at a Tamil cultural event",
    shape: "portrait",
  },
  {
    src: "/images/about/about-opening.jpg",
    title: "Traditional Inauguration",
    caption: "Lighting the kuthuvilakku with respected guests",
    shape: "landscape",
  },
  {
    src: "/images/about/about-honour-ponnadai.jpg",
    title: "Recognition for Excellence",
    caption: "Honoured with a ponnadai as a leading printing house in Switzerland",
    shape: "landscape",
  },
];

const VALUES = [
  { icon: Palette, title: "Creative In-House Design", text: "Every card, flyer and booklet is designed by our own team — personalised with your photos, names and wording." },
  { icon: Globe2, title: "Multilingual Typesetting", text: "Clean, accurate Tamil, English, German & French typesetting for families and businesses across Europe." },
  { icon: Printer, title: "Premium Print Quality", text: "Sharp full-colour offset & digital printing on high-grade boards with matt, gloss, silk and gold-foil finishes." },
  { icon: ShieldCheck, title: "Proof Before Print", text: "You approve a digital proof before every print run, so the final result is exactly what you expect." },
  { icon: Handshake, title: "Personal Service", text: "Direct contact by phone & WhatsApp — friendly guidance from first idea to final delivery." },
  { icon: Layers, title: "Everything Under One Roof", text: "From visiting cards to roll-up standees and souvenir books — one trusted partner for all your printing." },
];

export default async function AboutPage() {
  const [s, categories] = await Promise.all([getSettings(), getHomeCategories()]);
  const totalDesigns = categories.reduce((sum, c) => sum + (c.productCount || 0), 0);

  const stats = [
    { value: "25+", label: "Years of Printing Experience" },
    { value: `${totalDesigns || 95}+`, label: "Real Design Samples" },
    { value: `${categories.length || 8}`, label: "Printing Categories" },
    { value: "4", label: "Languages We Typeset" },
  ];

  return (
    <div>
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#5c0000] via-[#c80000] to-[#7a0000] text-white">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-[#fe0000]/30 blur-3xl" />
        <div className="container-x relative grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <Reveal3D className="lg:col-span-6">
            <span className="badge bg-amber-300 text-[#3b0008]">About SEKAR SWISS</span>
            <h1 className="mt-4 font-serif text-4xl font-extrabold leading-tight sm:text-5xl">
              {s.aboutTitle || "Printing Your Moments with Perfection"}
            </h1>
            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-rose-100 sm:text-base">
              {s.aboutText ||
                "For more than 25 years, SEKAR SWISS has been the trusted printing partner of the Tamil community and local businesses across Switzerland and Europe."}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/products" className="btn-gold shine-on-hover">
                Explore Our Work <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn border-2 border-amber-300/60 bg-white/10 text-white hover:bg-white hover:text-brand-700">
                Contact Us
              </Link>
            </div>
          </Reveal3D>

          <Reveal3D delay={120} className="lg:col-span-6">
            <div className="relative">
              <Tilt3D intensity={8} className="rounded-3xl">
                <div className="overflow-hidden rounded-3xl border-4 border-white/15 bg-neutral-950 shadow-2xl">
                  <Img
                    src="/images/about/about-honour-ponnadai.jpg"
                    alt="SEKAR SWISS honoured at a community event"
                    loading="eager"
                    className="aspect-[3/2] w-full object-cover"
                  />
                </div>
              </Tilt3D>
              {/* Floating award badge */}
              <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-amber-300/60 bg-white px-4 py-3 text-gray-900 shadow-2xl sm:left-6 animate-float">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow">
                  <Trophy className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold leading-tight">Best Award Winner</p>
                  <p className="text-[11px] text-gray-500">Leading printing house in Switzerland</p>
                </div>
              </div>
              {/* Logo chip */}
              <div className="absolute -right-2 -top-5 hidden rounded-2xl bg-white p-2.5 shadow-2xl sm:block">
                <Img src="/images/brand/logo-full.jpg" alt="SEKAR SWISS logo" className="h-12 w-auto" />
              </div>
            </div>
          </Reveal3D>
        </div>
      </section>

      {/* ───────── STATS ───────── */}
      <section className="container-x relative z-10 -mt-2 pt-12">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((st, i) => (
            <Reveal3D key={st.label} delay={i * 70}>
              <div className="card h-full border-amber-200 p-5 text-center shine-on-hover">
                <p className="bg-gradient-to-r from-[#e00000] to-amber-500 bg-clip-text font-serif text-3xl font-extrabold text-transparent sm:text-4xl">
                  {st.value}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-gray-600">{st.label}</p>
              </div>
            </Reveal3D>
          ))}
        </div>
      </section>

      {/* ───────── OUR STORY ───────── */}
      <section className="container-x mt-20 grid items-center gap-10 lg:grid-cols-12">
        <Reveal3D className="lg:col-span-5">
          <div className="relative">
            <div aria-hidden className="absolute -left-3 -top-3 h-full w-full rounded-3xl border-2 border-amber-300" />
            <div className="relative overflow-hidden rounded-3xl bg-neutral-950 shadow-2xl">
              <Img src="/images/about/about-opening.jpg" alt="Traditional inauguration with guests" className="aspect-[3/2] w-full object-cover" />
            </div>
          </div>
        </Reveal3D>

        <Reveal3D delay={100} className="lg:col-span-7">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">Our Story</span>
          <h2 className="mt-2 font-serif text-3xl font-extrabold text-gray-900 sm:text-4xl">
            From one dream to a trusted name in Swiss printing
          </h2>
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-gray-700 sm:text-base">
            <p>
              More than <b>25 years ago</b>, our founder arrived in Switzerland as one among you. Through years of hands-on experience
              and hard work, he mastered the craft of printing — and built SEKAR SWISS into a name known for quality across the
              European Tamil community.
            </p>
            <p>
              Today we design and print everything that marks life&apos;s important moments: <b>birthday cards, Arangetram invitations,
              Kalvettu memorial booklets, souvenir books</b>, and the <b>flyers, visiting cards, banners and roll-ups</b> that help local
              businesses grow.
            </p>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              "Custom Tamil, English, German & French typesetting",
              "High-grade 350gsm boards, gold foil & premium finishes",
              "Dedicated proof review before every print run",
              "Fast, reliable delivery across Switzerland",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm font-medium text-gray-800">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                {point}
              </li>
            ))}
          </ul>
        </Reveal3D>
      </section>

      {/* ───────── AWARD / RECOGNITION ───────── */}
      <section className="relative mt-20 overflow-hidden bg-gradient-to-br from-[#1a0000] via-[#3d0000] to-[#1a0000] py-16 text-white">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="container-x relative grid items-center gap-10 lg:grid-cols-12">
          <Reveal3D className="lg:col-span-5">
            <Tilt3D intensity={8} className="mx-auto max-w-sm rounded-3xl">
              <div className="overflow-hidden rounded-3xl border-4 border-amber-300/70 bg-neutral-950 shadow-[0_25px_60px_-15px_rgba(251,191,36,0.45)]">
                {/* Natural size, uncropped poster */}
                <Img src="/images/about/about-best-award.jpg" alt="SEKAR SWISS Best Awards" className="h-auto w-full" />
              </div>
            </Tilt3D>
          </Reveal3D>

          <Reveal3D delay={120} className="lg:col-span-7">
            <span className="badge bg-amber-300 text-[#3b0008]">
              <Award className="mr-1 h-3.5 w-3.5" /> Recognition
            </span>
            <h2 className="mt-3 font-serif text-3xl font-extrabold sm:text-4xl">
              Honoured as a <span className="text-amber-300">leading printing house</span> in Switzerland
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
              At a recent community event in Switzerland, SEKAR SWISS was selected as one of the country&apos;s leading printing
              houses, and our founder was honoured with the traditional <b className="text-amber-200">ponnadai</b>. This recognition
              belongs to every customer who has trusted us with their most special moments.
            </p>

            <figure className="mt-7 rounded-2xl border border-amber-300/30 bg-white/5 p-5 backdrop-blur">
              <Quote className="h-7 w-7 text-amber-300" />
              <blockquote className="mt-2 font-serif text-lg leading-relaxed text-white/95">
                நன்றிகள்… எமது இந்த வெற்றிக்கு ஆதரவு தந்த அனைத்து வாடிக்கையாளர்களுக்கும் நன்றிகள்.
              </blockquote>
              <figcaption className="mt-2 text-xs text-white/60">
                &ldquo;Thank you to every customer who supported us on this journey.&rdquo; — SEKAR SWISS
              </figcaption>
            </figure>
          </Reveal3D>
        </div>
      </section>

      {/* ───────── WHAT WE PRINT ───────── */}
      {categories.length > 0 && (
        <section className="container-x mt-20">
          <Reveal3D>
            <h2 className="section-title">What We Print</h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-600">
              Real designs from our studio — explore each collection.
            </p>
          </Reveal3D>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c, idx) => (
              <Reveal3D key={c.id} delay={(idx % 4) * 60}>
                <Link
                  href={`/category/${c.slug}`}
                  className="card group block overflow-hidden transition hover:-translate-y-1 hover:border-amber-400 hover:shadow-card-hover"
                >
                  <div className="aspect-[670/474] w-full overflow-hidden bg-neutral-950">
                    <Img src={c.image} alt={c.name} className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <span className="truncate font-semibold text-gray-900 group-hover:text-brand-600">{c.name}</span>
                    <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                      {c.productCount}
                    </span>
                  </div>
                </Link>
              </Reveal3D>
            ))}
          </div>
        </section>
      )}

      {/* ───────── WHY CHOOSE US ───────── */}
      <section className="mt-20 bg-gradient-to-br from-[#fff1f1] via-white to-[#fff7ec] py-16">
        <div className="container-x">
          <Reveal3D>
            <h2 className="section-title">Why Families &amp; Businesses Choose Us</h2>
          </Reveal3D>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v, i) => (
              <Reveal3D key={v.title} delay={(i % 3) * 80}>
                <Tilt3D intensity={8} className="h-full rounded-2xl">
                  <div className="card h-full p-6 shine-on-hover">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fe0000] to-[#8a0000] text-white shadow-lg">
                      <v.icon className="h-6 w-6" />
                    </span>
                    <h3 className="mt-4 font-serif text-lg font-bold text-gray-900">{v.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{v.text}</p>
                  </div>
                </Tilt3D>
              </Reveal3D>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── MOMENTS GALLERY ───────── */}
      <section className="container-x mt-20">
        <Reveal3D>
          <span className="mx-auto block w-fit text-xs font-bold uppercase tracking-[0.2em] text-brand-600">
            <Sparkles className="mr-1 inline h-3.5 w-3.5" /> Moments
          </span>
          <h2 className="section-title mt-1">Our Journey in Pictures</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-600">
            Celebrations, honours and community moments that shaped SEKAR SWISS. Tap any photo to view it full size.
          </p>
        </Reveal3D>
        <div className="mt-8">
          <AboutMoments items={MOMENTS} />
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="container-x my-20">
        <Reveal3D>
          <Tilt3D intensity={6} className="rounded-3xl">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#8a0000] via-[#e00000] to-[#7a0000] p-8 text-center text-white shadow-2xl sm:p-12 shine-on-hover">
              <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-amber-300/25 blur-3xl" />
              <Award className="mx-auto h-11 w-11 text-amber-300 animate-float" />
              <h2 className="mt-3 font-serif text-2xl font-extrabold sm:text-3xl">Let&apos;s print your next special moment</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-rose-100">
                Share your idea with us — we&apos;ll design it, send you a proof and deliver a print you&apos;ll be proud of.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/contact" className="btn-gold">
                  Request a Quote <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/gallery" className="btn border-2 border-amber-300/60 bg-white/10 text-white hover:bg-white hover:text-brand-700">
                  View Gallery
                </Link>
              </div>
            </div>
          </Tilt3D>
        </Reveal3D>
      </section>
    </div>
  );
}

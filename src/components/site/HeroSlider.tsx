"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Img } from "@/components/ui/Img";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { cn } from "@/lib/utils";

type Slide = {
  id: string;
  image: string;
  kicker: string;
  title: string;
  highlight: string;
  subtitle: string;
  buttonText: string;
  link: string;
};

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => window.clearInterval(t);
  }, [slides.length]);

  if (!slides.length) return null;
  const current = slides[i];

  return (
    <section className="relative overflow-hidden bg-[#2b000a] text-white">
      {/* Seamless full-bleed background photography */}
      <div className="absolute inset-0">
        {slides.map((s, idx) => (
          <div
            key={s.id}
            className={cn(
              "absolute inset-0 transition-all duration-1000 ease-out",
              idx === i ? "scale-100 opacity-100" : "scale-105 opacity-0 pointer-events-none",
            )}
          >
            <Img
              src={s.image}
              alt={s.title}
              loading={idx === 0 ? "eager" : "lazy"}
              className="h-full w-full object-cover object-center md:object-right"
            />
          </div>
        ))}
        {/* Royal maroon & metallic gold seamless blend (no harsh box edge) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#2b000a] via-[#5c0018]/92 via-48% to-[#2b000a]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#240008]/90 via-transparent to-[#2b000a]/45" />
      </div>

      {/* Subtle 3D ambient glow & rotating golden mandala */}
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-amber-400/20 blur-3xl animate-float" />
      <svg
        aria-hidden
        viewBox="0 0 400 400"
        className="pointer-events-none absolute -left-16 bottom-[-120px] h-[380px] w-[380px] text-amber-300/10 animate-spin-slow"
      >
        <circle cx="200" cy="200" r="185" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="10 8" />
        <circle cx="200" cy="200" r="145" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 7" />
        <circle cx="200" cy="200" r="105" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>

      <div className="container-x relative z-10 grid min-h-[450px] items-center gap-8 pb-16 pt-12 sm:pb-20 md:min-h-[540px] md:grid-cols-12 md:pt-14">
        <div key={current.id} className="animate-fade-up md:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-3.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Premium Offset &amp; Gold Foil Printing
          </div>

          {current.kicker && (
            <p className="mt-4 font-[family-name:var(--font-script)] text-3xl text-amber-200 sm:text-4xl">
              {current.kicker}
            </p>
          )}
          <h1 className="mt-1 font-serif text-4xl font-extrabold leading-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
            {current.title}{" "}
            {current.highlight && (
              <span className="block bg-gradient-to-r from-[#fff5be] via-[#f6d365] to-[#fbbf24] bg-clip-text text-transparent">
                {current.highlight}
              </span>
            )}
          </h1>
          {current.subtitle && <p className="mt-3 max-w-lg text-sm text-rose-100/95 sm:text-base">{current.subtitle}</p>}

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={current.link || "/products"} className="btn-gold shine-on-hover">
              {current.buttonText || "Explore Our Products"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn border-2 border-amber-300/60 bg-black/25 text-white backdrop-blur-md hover:bg-white hover:text-brand-700">
              Request Quote
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-2.5 text-xs">
            {["Custom Tamil & English", "Gold Foil & Laser-Cut", "Fast Delivery"].map((tag) => (
              <span key={tag} className="rounded-full border border-white/20 bg-black/25 px-3 py-1 text-rose-100 backdrop-blur-md">
                ✓ {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive 3D glassmorphic slide selector cards on right bottom */}
        {slides.length > 1 && (
          <div className="flex items-end justify-start gap-2.5 md:col-span-5 md:justify-end">
            {slides.map((s, idx) => (
              <Tilt3D key={s.id} intensity={14} className="rounded-xl">
                <button
                  onClick={() => setI(idx)}
                  aria-label={`View slide ${idx + 1}: ${s.title}`}
                  className={cn(
                    "group relative overflow-hidden rounded-xl border-2 transition-all duration-300",
                    idx === i
                      ? "h-16 w-24 border-amber-300 shadow-xl shadow-black/50 scale-105 sm:h-20 sm:w-28"
                      : "h-14 w-20 border-white/30 opacity-70 hover:opacity-100 sm:h-16 sm:w-24",
                  )}
                >
                  <Img src={s.image} alt={s.title} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span className="absolute bottom-1 left-1.5 right-1.5 truncate text-left text-[10px] font-semibold text-white">
                    {s.title}
                  </span>
                </button>
              </Tilt3D>
            ))}
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={() => setI((n) => (n - 1 + slides.length) % slides.length)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/25 bg-black/35 p-2.5 text-white backdrop-blur hover:bg-white hover:text-brand-700 md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => setI((n) => (n + 1) % slides.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/25 bg-black/35 p-2.5 text-white backdrop-blur hover:bg-white hover:text-brand-700 md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </section>
  );
}

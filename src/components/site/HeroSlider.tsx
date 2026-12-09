"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Img } from "@/components/ui/Img";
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
    <section className="relative overflow-hidden bg-[#3d0000] text-white">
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
        {/* Pure logo-red & gold seamless blend */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#3d0000] via-[#990000]/92 via-48% to-[#3d0000]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2e0000]/90 via-transparent to-[#3d0000]/45" />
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

      <div className="container-x relative z-10 grid min-h-[340px] items-center gap-6 pb-12 pt-8 sm:min-h-[450px] sm:gap-8 sm:pb-20 sm:pt-12 md:min-h-[540px] md:grid-cols-12 md:pt-14">
        <div key={current.id} className="animate-fade-up md:col-span-7">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-white/10 px-3 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-md sm:gap-2 sm:px-3.5 sm:text-xs">
            <Sparkles className="h-3 w-3 text-amber-300 sm:h-3.5 sm:w-3.5" /> Premium Offset &amp; Gold Foil Printing
          </div>

          {current.kicker && (
            <p className="mt-3 font-[family-name:var(--font-script)] text-2xl text-amber-200 sm:mt-4 sm:text-4xl">
              {current.kicker}
            </p>
          )}
          <h1 className="mt-1 font-serif text-2xl font-extrabold leading-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
            {current.title}{" "}
            {current.highlight && (
              <span className="block bg-gradient-to-r from-[#fff5be] via-[#f6d365] to-[#fbbf24] bg-clip-text text-transparent">
                {current.highlight}
              </span>
            )}
          </h1>
          {current.subtitle && <p className="mt-2.5 max-w-lg text-xs text-rose-100/95 sm:mt-3 sm:text-base">{current.subtitle}</p>}

          <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
            <Link href={current.link || "/products"} className="btn-gold shine-on-hover px-4 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm">
              {current.buttonText || "Explore Our Products"} <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
            <Link href="/contact" className="btn border-2 border-amber-300/60 bg-black/25 px-4 py-2 text-xs text-white backdrop-blur-md hover:bg-white hover:text-brand-700 sm:px-5 sm:py-2.5 sm:text-sm">
              Request Quote
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 text-[11px] sm:mt-8 sm:gap-2.5 sm:text-xs">
            {["Custom Tamil & English", "Gold Foil & Laser-Cut", "Fast Delivery"].map((tag) => (
              <span key={tag} className="rounded-full border border-white/20 bg-black/25 px-2.5 py-1 text-rose-100 backdrop-blur-md sm:px-3">
                ✓ {tag}
              </span>
            ))}
          </div>
        </div>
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

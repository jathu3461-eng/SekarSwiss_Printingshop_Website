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
    const t = window.setInterval(() => setI((n) => (n + 1) % slides.length), 5500);
    return () => window.clearInterval(t);
  }, [slides.length]);

  if (!slides.length) return null;
  const current = slides[i];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-100">
      {/* Subtle 3D floating ambient orbs */}
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-200/35 blur-3xl animate-float" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 right-10 h-80 w-80 rounded-full bg-brand-300/25 blur-3xl animate-float-3d" />

      <div className="container-x relative grid min-h-[400px] items-center gap-8 py-9 md:min-h-[490px] md:grid-cols-12 md:py-12">
        <div key={current.id} className="z-10 animate-fade-up md:col-span-6">
          {current.kicker && (
            <p className="font-[family-name:var(--font-script)] text-3xl text-gray-800 sm:text-4xl">
              {current.kicker}
            </p>
          )}
          <h1 className="mt-1 font-serif text-4xl font-extrabold leading-tight text-gray-900 sm:text-5xl lg:text-6xl">
            {current.title}{" "}
            {current.highlight && <span className="block text-brand-600 drop-shadow-sm">{current.highlight}</span>}
          </h1>
          {current.subtitle && <p className="mt-3 max-w-md text-sm text-gray-700 sm:text-base">{current.subtitle}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={current.link || "/products"} className="btn-primary shine-on-hover">
              {current.buttonText || "Explore Our Products"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-outline">
              Request Quote
            </Link>
          </div>
        </div>

        <div className="relative md:col-span-6 perspective-1000">
          <Tilt3D intensity={12} className="rounded-3xl">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl shadow-brand-900/15 shine-on-hover">
              <Img
                src={current.image}
                alt={current.title}
                loading="eager"
                className="h-full w-full object-cover transition duration-700"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-brand-900/10 via-transparent to-white/20" />
            </div>
            <div className="pointer-events-none absolute -bottom-3 -left-3 hidden items-center gap-2 rounded-2xl border border-brand-100 bg-white/95 px-4 py-2.5 text-xs font-bold text-brand-700 shadow-xl backdrop-blur sm:flex animate-float">
              <Sparkles className="h-4 w-4 text-amber-500" /> Gold Foil &amp; Custom Print
            </div>
          </Tilt3D>
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={() => setI((n) => (n - 1 + slides.length) % slides.length)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/85 p-2 text-gray-800 shadow hover:bg-white md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => setI((n) => (n + 1) % slides.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/85 p-2 text-gray-800 shadow hover:bg-white md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="flex justify-center gap-2 pb-5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setI(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={cn("h-2.5 rounded-full transition-all", idx === i ? "w-7 bg-brand-600" : "w-2.5 bg-brand-200")}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

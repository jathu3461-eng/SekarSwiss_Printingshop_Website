"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Slide = {
  id: string;
  image: string;
  kicker?: string;
  title?: string;
  highlight?: string;
  subtitle?: string;
  buttonText?: string;
  link?: string;
};

const OFFICIAL_BANNERS = [
  {
    id: "sekar-banner-1",
    image: "/images/banners/banner-1.jpg",
    alt: "SEKAR SWISS Wedding Cards — திருமண அழைப்பிதழ்கள்",
    href: "/category/wedding-invitation",
  },
  {
    id: "sekar-banner-2",
    image: "/images/banners/banner-2.jpg",
    alt: "SEKAR SWISS Traditional Wedding Invitation Cards",
    href: "/category/wedding-invitation",
  },
  {
    id: "sekar-banner-3",
    image: "/images/banners/banner-3.jpg",
    alt: "SEKAR SWISS Digital Printing — Window Graphics, Roll-Up Banners, Canvas & Vinyl",
    href: "/products",
  },
  {
    id: "sekar-banner-4",
    image: "/images/banners/banner-4.jpg",
    alt: "SEKAR SWISS Digital Printing Solutions — Backlit Signage, Stickers & Decals",
    href: "/products",
  },
  {
    id: "sekar-banner-5",
    image: "/images/banners/banner-5.jpg",
    alt: "SEKAR SWISS Professional Offset Printing Solutions",
    href: "/products",
  },
  {
    id: "sekar-banner-6",
    image: "/images/banners/banner-6.jpg",
    alt: "SEKAR SWISS எங்கள் சேவைகள் — Complete Printing Services in Switzerland",
    href: "/contact",
  },
];

const INTERVAL_MS = 5000;

export function HeroSlider({ slides: _slides }: { slides?: Slide[] }) {
  void _slides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const total = OFFICIAL_BANNERS.length;

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % total);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  const goPrev = () => setIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setIndex((prev) => (prev + 1) % total);

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext();
      else goPrev();
    }
  }

  return (
    <section
      aria-label="Featured Sekar Swiss Banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative w-full overflow-hidden border-b border-amber-300/60 bg-[#2a0004] shadow-md"
    >
      {/* Exact 3:1 panoramic stage so 100% of every banner artwork is sharp and uncropped on mobile & desktop */}
      <div className="relative aspect-[3/1] w-full overflow-hidden bg-white">
        {OFFICIAL_BANNERS.map((banner, idx) => {
          const active = idx === index;
          return (
            <Link
              key={banner.id}
              href={banner.href}
              aria-hidden={!active}
              tabIndex={active ? 0 : -1}
              className={cn(
                "absolute inset-0 block h-full w-full transition-opacity duration-700 ease-in-out",
                active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={banner.image}
                alt={banner.alt}
                loading={idx === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover"
              />
            </Link>
          );
        })}

        {/* Previous / Next Navigation Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous banner"
          className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/45 text-white shadow-md backdrop-blur-sm transition hover:bg-brand-600 sm:left-4 sm:h-10 sm:w-10"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next banner"
          className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/45 text-white shadow-md backdrop-blur-sm transition hover:bg-brand-600 sm:right-4 sm:h-10 sm:w-10"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        {/* Bottom Dot Indicators */}
        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 backdrop-blur-sm sm:bottom-3 sm:gap-2 sm:px-3 sm:py-1.5">
          {OFFICIAL_BANNERS.map((banner, idx) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Show banner ${idx + 1}`}
              aria-current={idx === index ? "true" : undefined}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                idx === index ? "w-6 bg-amber-300 sm:w-7" : "w-2 bg-white/60 hover:bg-white",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

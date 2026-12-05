"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { cn } from "@/lib/utils";

export type Moment = {
  src: string;
  title: string;
  caption: string;
  /** "landscape" (3:2) or "portrait" (3:4) — matches the real photo shape so nothing is cropped */
  shape: "landscape" | "portrait";
};

export function AboutMoments({ items }: { items: Moment[] }) {
  const [active, setActive] = useState<number | null>(null);

  const close = () => setActive(null);
  const prev = () => setActive((n) => (n === null ? n : (n - 1 + items.length) % items.length));
  const next = () => setActive((n) => (n === null ? n : (n + 1) % items.length));

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return (
    <>
      {/* Masonry-style columns keep each real photo at its natural shape */}
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
        {items.map((m, i) => (
          <Reveal3D key={m.src} delay={(i % 3) * 80} className="break-inside-avoid">
            <button
              onClick={() => setActive(i)}
              className="group relative block w-full overflow-hidden rounded-2xl border border-gray-100 bg-neutral-950 text-left shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              aria-label={`Open photo: ${m.title}`}
            >
              <div className={cn("w-full overflow-hidden", m.shape === "portrait" ? "aspect-[3/4]" : "aspect-[3/2]")}>
                <Img
                  src={m.src}
                  alt={m.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-90 transition group-hover:opacity-100" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-serif text-base font-bold text-white sm:text-lg">{m.title}</p>
                <p className="mt-0.5 text-xs text-white/80">{m.caption}</p>
              </div>
              <span className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-gray-800 opacity-0 shadow transition group-hover:opacity-100">
                <Expand className="h-4 w-4" />
              </span>
            </button>
          </Reveal3D>
        ))}
      </div>

      {active !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4" onClick={close}>
          <button onClick={close} className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25" aria-label="Close">
            <X className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25 sm:left-6"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <figure className="max-w-5xl text-center animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <Img src={items[active].src} alt={items[active].title} loading="eager" className="mx-auto max-h-[80vh] w-auto rounded-xl object-contain shadow-2xl" />
            <figcaption className="mt-3">
              <p className="font-serif text-lg font-bold text-white">{items[active].title}</p>
              <p className="text-sm text-white/75">{items[active].caption}</p>
              <p className="mt-1 text-xs text-white/50">
                {active + 1} / {items.length}
              </p>
            </figcaption>
          </figure>
          <button
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25 sm:right-6"
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </>
  );
}

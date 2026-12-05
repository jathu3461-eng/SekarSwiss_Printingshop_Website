"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn } from "lucide-react";
import { Img } from "@/components/ui/Img";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { cn, PLACEHOLDER_IMG } from "@/lib/utils";

type ImageItem = { id: string; url: string; alt: string };

export function ProductGallery({ images, name }: { images: ImageItem[]; name: string }) {
  const list = images.length ? images : [{ id: "0", url: PLACEHOLDER_IMG, alt: name }];
  const [idx, setIdx] = useState(0);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const prev = () => setIdx((n) => (n - 1 + list.length) % list.length);
  const next = () => setIdx((n) => (n + 1) % list.length);

  return (
    <div className="perspective-1000">
      <Tilt3D intensity={zoom ? 0 : 8} className="rounded-3xl">
        <div
          className="group relative aspect-[670/474] w-full overflow-hidden rounded-3xl border border-gray-100 bg-neutral-950 shadow-card shine-on-hover"
          onTouchStart={(e) => setTouchStart(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStart === null) return;
            const dx = e.changedTouches[0].clientX - touchStart;
            if (dx > 40) prev();
            if (dx < -40) next();
            setTouchStart(null);
          }}
        >
          <Img
            key={list[idx].id}
            src={list[idx].url}
            alt={list[idx].alt || name}
            loading="eager"
            onClick={() => setFull(true)}
            className={cn(
              "h-full w-full cursor-zoom-in object-contain transition duration-500 animate-fade-up",
              zoom && "scale-150 cursor-zoom-out",
            )}
          />
          <div className="absolute bottom-3 right-3 flex gap-2">
            <button
              onClick={() => setZoom((z) => !z)}
              className="rounded-full bg-white/90 p-2 text-gray-800 shadow hover:bg-white"
              aria-label="Zoom image"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setFull(true)}
              className="rounded-full bg-white/90 p-2 text-gray-800 shadow hover:bg-white"
              aria-label="Full screen"
            >
              <Expand className="h-4 w-4" />
            </button>
          </div>

          {list.length > 1 && (
            <>
              <button onClick={prev} aria-label="Previous image" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button onClick={next} aria-label="Next image" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white">
                <ChevronRight className="h-5 w-5" />
              </button>
              <span className="badge absolute bottom-3 left-3 bg-black/65 text-white">
                {idx + 1} / {list.length}
              </span>
            </>
          )}
        </div>
      </Tilt3D>

      {list.length > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {list.map((img, i) => (
            <button
              key={img.id}
              onClick={() => {
                setIdx(i);
                setZoom(false);
              }}
              className={cn(
                "h-16 aspect-[670/474] shrink-0 overflow-hidden rounded-xl border-2 bg-neutral-950 transition duration-200 hover:-translate-y-0.5",
                i === idx ? "border-brand-600 ring-2 ring-brand-200" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Img src={img.url} alt={img.alt || name} className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}

      {full && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setFull(false)}>
          <button
            onClick={() => setFull(false)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
            aria-label="Close lightbox"
          >
            <X className="h-6 w-6" />
          </button>
          {list.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              aria-label="Previous"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}
          <div className="max-h-[88vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <Img src={list[idx].url} alt={list[idx].alt || name} className="max-h-[82vh] w-auto rounded-xl object-contain" />
            {list[idx].alt && <p className="mt-2 text-center text-sm text-white/80">{list[idx].alt}</p>}
          </div>
          {list.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              aria-label="Next"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

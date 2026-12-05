"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";

type Item = { id: string; url: string; caption: string };

export function GalleryGrid({ items }: { items: Item[] }) {
  const [active, setActive] = useState<Item | null>(null);

  return (
    <>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((img, i) => (
          <Reveal3D key={img.id} delay={(i % 3) * 70}>
            <Tilt3D intensity={10} className="rounded-2xl">
              <button
                onClick={() => setActive(img)}
                className="card group w-full overflow-hidden text-left transition hover:shadow-card-hover shine-on-hover"
              >
                <div className="aspect-[670/474] w-full overflow-hidden bg-neutral-950">
                  <Img src={img.url} alt={img.caption || "Printing sample"} className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]" />
                </div>
                {img.caption && <p className="p-3 text-xs font-medium text-gray-700">{img.caption}</p>}
              </button>
            </Tilt3D>
          </Reveal3D>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setActive(null)}>
          <button onClick={() => setActive(null)} className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white" aria-label="Close">
            <X className="h-6 w-6" />
          </button>
          <div className="max-w-3xl text-center animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <Img src={active.url} alt={active.caption} className="max-h-[82vh] w-auto rounded-2xl object-contain" />
            {active.caption && <p className="mt-3 text-sm text-white/85">{active.caption}</p>}
          </div>
        </div>
      )}
    </>
  );
}

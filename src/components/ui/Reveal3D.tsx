"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

/** Smooth 3D perspective entrance animation when scrolled into view. */
export function Reveal3D({ children, className, delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transform: shown
          ? "perspective(1100px) translateY(0) rotateX(0deg) scale(1)"
          : "perspective(1100px) translateY(26px) rotateX(8deg) scale(0.97)",
        opacity: shown ? 1 : 0,
      }}
      className={cn("transition-all duration-700 ease-out will-change-transform", className)}
    >
      {children}
    </div>
  );
}

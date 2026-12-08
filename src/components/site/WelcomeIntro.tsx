"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FastForward, Sparkles, Volume2, VolumeX } from "lucide-react";
import { IntroAudioEngine } from "./WelcomeIntroAudio";

const SESSION_KEY = "sekar_swiss_intro_seen";
export const REPLAY_INTRO_EVENT = "sekar:replay-intro";

type Phase = "entrance" | "running" | "pushing" | "opening" | "reveal" | "exiting";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  twinkle: number;
  phase: number;
  star: boolean;
};

export function WelcomeIntro() {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<Phase>("entrance");
  const [muted, setMuted] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<IntroAudioEngine | null>(null);
  const timersRef = useRef<number[]>([]);
  const phaseRef = useRef<Phase>("entrance");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const finishIntro = useCallback(() => {
    clearTimers();
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors in private mode
    }
    setPhase("exiting");
    audioRef.current?.stop();
    setMuted(true);
    const id = window.setTimeout(() => {
      setVisible(false);
    }, 650);
    timersRef.current.push(id);
  }, [clearTimers]);

  const startSequence = useCallback(
    (isReduced: boolean) => {
      clearTimers();
      setVisible(true);

      if (isReduced) {
        setPhase("reveal");
        timersRef.current.push(window.setTimeout(finishIntro, 2600));
        return;
      }

      setPhase("entrance");
      timersRef.current.push(window.setTimeout(() => setPhase("running"), 750));
      timersRef.current.push(window.setTimeout(() => setPhase("pushing"), 2550));
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("opening");
          audioRef.current?.playRevealChord();
        }, 3150),
      );
      timersRef.current.push(window.setTimeout(() => setPhase("reveal"), 4150));
      timersRef.current.push(window.setTimeout(finishIntro, 7800));
    },
    [clearTimers, finishIntro],
  );

  // Initial session check + Replay event listener
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (!alreadySeen) {
      startSequence(prefersReduced);
    }

    const onReplay = () => {
      startSequence(prefersReduced);
    };
    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => {
      window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
      clearTimers();
      audioRef.current?.stop();
    };
  }, [startSequence, clearTimers]);

  // Body scroll lock & Escape key to skip
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishIntro();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, finishIntro]);

  // Subtle floating golden particles & sparkles canvas
  useEffect(() => {
    if (!visible || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const spawn = (burst = false): Particle => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (burst) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.35 + Math.random() * 1.1;
        return {
          x: w / 2 + (Math.random() - 0.5) * 120,
          y: h / 2 + (Math.random() - 0.5) * 140,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          size: 1.5 + Math.random() * 3.2,
          alpha: 0.45 + Math.random() * 0.55,
          twinkle: 0.02 + Math.random() * 0.04,
          phase: Math.random() * Math.PI * 2,
          star: Math.random() > 0.55,
        };
      }
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.2 - Math.random() * 0.45,
        size: 1.2 + Math.random() * 2.4,
        alpha: 0.25 + Math.random() * 0.5,
        twinkle: 0.015 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
        star: Math.random() > 0.72,
      };
    };

    const particles: Particle[] = Array.from({ length: 34 }, () => spawn(false));
    let burstAdded = false;

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const curPhase = phaseRef.current;
      if ((curPhase === "opening" || curPhase === "reveal") && !burstAdded) {
        burstAdded = true;
        for (let i = 0; i < 42; i++) particles.push(spawn(true));
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkle;

        if (p.y < -20) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        if (p.x < -20) p.x = w + 12;
        if (p.x > w + 20) p.x = -12;

        const a = p.alpha * (0.55 + 0.45 * Math.sin(p.phase));
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, a));

        if (p.star) {
          ctx.translate(p.x, p.y);
          ctx.fillStyle = "#fde68a";
          const s = p.size * 2.1;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
          grad.addColorStop(0, "rgba(255, 244, 200, 1)");
          grad.addColorStop(0.45, "rgba(246, 211, 101, 0.75)");
          grad.addColorStop(1, "rgba(212, 175, 55, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [visible, reducedMotion]);

  function toggleAudio() {
    if (!audioRef.current) {
      audioRef.current = new IntroAudioEngine();
    }
    if (muted) {
      audioRef.current.start();
      setMuted(false);
    } else {
      audioRef.current.stop();
      setMuted(true);
    }
  }

  if (!visible) return null;

  const doorsOpen = phase === "opening" || phase === "reveal" || phase === "exiting";
  const showRevealText = phase === "reveal" || phase === "exiting";
  const isExiting = phase === "exiting";

  // Baby Ganesha choreography: enters from right, runs to center seam, pushes gently, then fades into golden aura
  const ganeshaContainerStyle: React.CSSProperties =
    phase === "entrance"
      ? { transform: "translate3d(44vw, 0, 0) scale(0.92)", opacity: 0 }
      : phase === "running"
        ? {
            transform: "translate3d(4vw, 0, 0) scale(1)",
            opacity: 1,
            transition: "transform 1.75s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.45s ease-out",
          }
        : phase === "pushing"
          ? {
              transform: "translate3d(1vw, 0, 0) scale(1.03)",
              opacity: 1,
              transition: "transform 0.55s ease-out",
            }
          : {
              transform: "translate3d(16vw, 8px, 0) scale(0.86)",
              opacity: 0,
              transition: "transform 0.95s ease-in-out, opacity 0.75s ease-out",
            };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Serkar Swiss Printers"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden transition-all duration-700 ease-out ${
        isExiting ? "pointer-events-none scale-[1.06] opacity-0" : "scale-100 opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(ellipse at 50% 42%, #3a190a 0%, #1d0905 55%, #0c0302 100%)",
      }}
    >
      {/* Warm golden ambience behind the doorway */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: doorsOpen ? 1 : 0.35,
          background:
            "radial-gradient(circle at 50% 48%, rgba(255, 241, 198, 0.96) 0%, rgba(246, 206, 108, 0.58) 28%, rgba(184, 118, 22, 0.22) 55%, rgba(16, 4, 2, 0) 80%)",
        }}
      />

      {/* Golden light rays expanding as doors swing open */}
      {doorsOpen && !reducedMotion && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(253,230,138,0.16) 14deg, transparent 32deg, rgba(251,191,36,0.12) 52deg, transparent 74deg, rgba(253,230,138,0.18) 98deg, transparent 122deg, rgba(251,191,36,0.14) 150deg, transparent 180deg, rgba(253,230,138,0.16) 210deg, transparent 240deg, rgba(251,191,36,0.14) 275deg, transparent 310deg, rgba(253,230,138,0.15) 340deg, transparent 360deg)",
            animation: "intro-light-rays 4.5s ease-out forwards",
          }}
        />
      )}

      {/* Floating golden particles canvas */}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-30 h-full w-full" />

      {/* Top Controls: Mute/Unmute Music + Skip Intro */}
      <div className="absolute right-4 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleAudio}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-black/45 px-3.5 py-2 text-xs font-semibold text-amber-100 backdrop-blur-md transition hover:border-amber-300 hover:bg-black/65"
          aria-label={muted ? "Unmute background music" : "Mute background music"}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5 text-amber-300" /> : <Volume2 className="h-3.5 w-3.5 text-amber-300" />}
          <span className="hidden sm:inline">{muted ? "Sound Off" : "Sound On"}</span>
        </button>
        <button
          type="button"
          onClick={finishIntro}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-black/50 px-4 py-2 text-xs font-semibold text-amber-100 backdrop-blur-md transition hover:border-amber-200 hover:bg-amber-400 hover:text-[#2a0903]"
        >
          <span>Skip Intro</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main 3D Stage */}
      <div className="relative z-20 flex h-full w-full flex-col items-center justify-center px-4">
        {/* Grand Carved Archway & Double Door Frame */}
        <div
          className="relative flex items-center justify-center"
          style={{
            width: "min(92vw, 560px)",
            height: "min(68vh, 540px)",
            perspective: "1800px",
          }}
        >
          {/* Decorative Wedding-Stationery Floral Arch Toran (Top) */}
          <svg
            aria-hidden
            viewBox="0 0 600 84"
            className={`pointer-events-none absolute -top-9 left-1/2 z-40 w-[108%] -translate-x-1/2 drop-shadow-[0_8px_18px_rgba(0,0,0,0.6)] transition-opacity duration-700 ${
              showRevealText ? "opacity-45" : "opacity-95"
            }`}
            fill="none"
          >
            <defs>
              <linearGradient id="toranGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#b8860b" />
                <stop offset="30%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="70%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#b8860b" />
              </linearGradient>
            </defs>
            {/* Graceful scalloped garland curves */}
            <path d="M18 18 Q105 62 195 26 Q300 72 405 26 Q495 62 582 18" stroke="url(#toranGold)" strokeWidth="4" strokeLinecap="round" />
            <path d="M36 22 Q115 52 195 30 Q300 62 405 30 Q485 52 564 22" stroke="#fff7ed" strokeOpacity="0.65" strokeWidth="1.6" strokeDasharray="3 6" />
            {/* Delicate lotus & marigold accents */}
            {[105, 195, 300, 405, 495].map((cx, i) => {
              const cy = i === 2 ? 52 : i % 2 === 0 ? 44 : 30;
              const r = i === 2 ? 12 : 8;
              return (
                <g key={cx}>
                  <circle cx={cx} cy={cy} r={r} fill="url(#toranGold)" />
                  <circle cx={cx} cy={cy} r={r * 0.45} fill="#fff7ed" />
                  <line x1={cx} y1={cy + r} x2={cx} y2={cy + r + (i === 2 ? 16 : 10)} stroke="url(#toranGold)" strokeWidth="1.6" />
                  <circle cx={cx} cy={cy + r + (i === 2 ? 18 : 12)} r="3" fill="#fde68a" />
                </g>
              );
            })}
          </svg>

          {/* Outer Ornate Wooden & Gold Doorway Frame */}
          <div
            className="relative h-full w-full overflow-hidden rounded-t-[36px] border-[3px] border-amber-400/70 bg-[#1a0a04] shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_60px_rgba(245,158,11,0.25)]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Radiant Warm Cream & Gold Sanctuary Behind Doors */}
            <div
              aria-hidden
              className="absolute inset-0 transition-opacity duration-1000"
              style={{
                opacity: doorsOpen ? 1 : 0.25,
                background:
                  "radial-gradient(ellipse at 50% 45%, #fffdf5 0%, #fef3c7 34%, #f5c969 68%, #9a5b13 100%)",
              }}
            />

            {/* Scene 3: Magical Welcome Reveal Typography */}
            <div
              className={`absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center transition-all duration-1000 ${
                showRevealText ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <p
                className="font-serif text-xs italic tracking-[0.22em] text-[#7c3d0c] sm:text-sm"
                style={{
                  transition: "opacity 0.8s ease 0.1s, transform 0.8s ease 0.1s",
                  opacity: showRevealText ? 1 : 0,
                  transform: showRevealText ? "translateY(0)" : "translateY(14px)",
                }}
              >
                A World of Beautiful Impressions
              </p>

              <p
                className="mt-3 font-serif text-base font-medium tracking-[0.28em] text-[#8a4508] uppercase sm:mt-4 sm:text-lg"
                style={{
                  transition: "opacity 0.8s ease 0.35s, transform 0.8s ease 0.35s",
                  opacity: showRevealText ? 1 : 0,
                  transform: showRevealText ? "translateY(0)" : "translateY(14px)",
                }}
              >
                Welcome to
              </p>

              <h1
                className="mt-2 bg-clip-text font-serif text-3xl font-extrabold leading-tight tracking-[0.06em] text-transparent sm:text-5xl md:text-[3.25rem]"
                style={{
                  backgroundImage:
                    "linear-gradient(120deg, #6b2d00 0%, #b45309 22%, #e6a817 48%, #7c2d12 72%, #b45309 100%)",
                  backgroundSize: "220% 220%",
                  animation: showRevealText && !reducedMotion ? "intro-gold-shimmer 4s ease infinite" : undefined,
                  filter: "drop-shadow(0 2px 10px rgba(255, 248, 220, 0.9))",
                  transition: "opacity 0.95s ease 0.55s, transform 0.95s ease 0.55s",
                  opacity: showRevealText ? 1 : 0,
                  transform: showRevealText ? "translateY(0) scale(1)" : "translateY(18px) scale(0.96)",
                }}
              >
                SERKAR SWISS
                <span className="block text-2xl tracking-[0.18em] sm:text-3xl md:text-4xl">PRINTERS</span>
              </h1>

              {/* Subtle ornamental gold divider */}
              <div
                className="my-4 flex items-center gap-3"
                style={{
                  transition: "opacity 0.8s ease 0.85s, transform 0.8s ease 0.85s",
                  opacity: showRevealText ? 1 : 0,
                  transform: showRevealText ? "scaleX(1)" : "scaleX(0.4)",
                }}
              >
                <span className="h-[1.5px] w-12 bg-gradient-to-r from-transparent to-[#b45309] sm:w-20" />
                <Sparkles className="h-4 w-4 text-[#b45309]" />
                <span className="h-[1.5px] w-12 bg-gradient-to-l from-transparent to-[#b45309] sm:w-20" />
              </div>

              <p
                className="font-serif text-sm font-medium tracking-[0.12em] text-[#5c2606] sm:text-base"
                style={{
                  transition: "opacity 0.8s ease 1.05s, transform 0.8s ease 1.05s",
                  opacity: showRevealText ? 1 : 0,
                  transform: showRevealText ? "translateY(0)" : "translateY(12px)",
                }}
              >
                Where Every Print Tells a Story
              </p>
            </div>

            {/* Golden seam light glow right before doors open */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-4 -translate-x-1/2 transition-all duration-500"
              style={{
                opacity: phase === "pushing" ? 1 : phase === "running" ? 0.55 : doorsOpen ? 0 : 0.3,
                background:
                  "linear-gradient(180deg, transparent 0%, rgba(254,240,138,0.95) 50%, transparent 100%)",
                filter: "blur(6px)",
              }}
            />

            {/* LEFT 3D Carved Wooden Door Leaf */}
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden border-r border-amber-500/40 shadow-[inset_-12px_0_24px_rgba(0,0,0,0.45)]"
              style={{
                transformOrigin: "left center",
                transform: doorsOpen ? "rotateY(-112deg)" : "rotateY(0deg)",
                transition: reducedMotion ? "opacity 0.4s ease" : "transform 1.45s cubic-bezier(0.22, 1, 0.36, 1)",
                opacity: reducedMotion && doorsOpen ? 0 : 1,
                backfaceVisibility: "hidden",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/intro/carved-door.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-amber-400/15 transition-opacity duration-1000"
                style={{ opacity: doorsOpen ? 0.65 : 0.25 }}
              />
            </div>

            {/* RIGHT 3D Carved Wooden Door Leaf (Mirrored symmetrically so both brass handles meet in the center) */}
            <div
              aria-hidden
              className="absolute inset-y-0 right-0 z-20 w-1/2 overflow-hidden border-l border-amber-500/40 shadow-[inset_12px_0_24px_rgba(0,0,0,0.45)]"
              style={{
                transformOrigin: "right center",
                transform: doorsOpen ? "rotateY(112deg)" : "rotateY(0deg)",
                transition: reducedMotion ? "opacity 0.4s ease" : "transform 1.45s cubic-bezier(0.22, 1, 0.36, 1)",
                opacity: reducedMotion && doorsOpen ? 0 : 1,
                backfaceVisibility: "hidden",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/intro/carved-door.jpg"
                alt=""
                className="h-full w-full -scale-x-100 object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-l from-black/20 via-transparent to-amber-400/15 transition-opacity duration-1000"
                style={{ opacity: doorsOpen ? 0.65 : 0.25 }}
              />
            </div>
          </div>

          {/* Warm stone courtyard floor shadow beneath the doorway */}
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-5 left-1/2 h-10 w-[112%] -translate-x-1/2 rounded-full blur-xl"
            style={{
              background: doorsOpen
                ? "radial-gradient(ellipse, rgba(253,230,138,0.65) 0%, rgba(217,119,6,0.22) 50%, transparent 75%)"
                : "radial-gradient(ellipse, rgba(0,0,0,0.85) 0%, transparent 75%)",
            }}
          />

          {/* Scene 2: Adorable 3D Baby Lord Ganesha running toward & gently pushing open the door */}
          {!reducedMotion && (
            <div
              className="pointer-events-none absolute bottom-2 left-1/2 z-30 -translate-x-1/2 sm:bottom-4"
              style={ganeshaContainerStyle}
            >
              <div className="relative flex flex-col items-center">
                {/* Soft golden aura behind Baby Ganesha */}
                <div
                  aria-hidden
                  className="absolute inset-2 rounded-full blur-2xl"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(254,240,138,0.65) 0%, rgba(245,158,11,0.22) 55%, transparent 75%)",
                  }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/intro/baby-ganesha.png"
                  alt="Baby Lord Ganesha welcoming you to Serkar Swiss Printers"
                  className="relative w-32 select-none drop-shadow-[0_14px_22px_rgba(0,0,0,0.6)] sm:w-44 md:w-48"
                  style={{
                    animation:
                      phase === "running"
                        ? "ganesha-run-bounce 0.52s ease-in-out infinite"
                        : phase === "pushing"
                          ? "ganesha-push-lean 0.55s ease-out forwards"
                          : undefined,
                  }}
                />
                {/* Ground contact shadow under Baby Ganesha's feet */}
                <div
                  aria-hidden
                  className="-mt-3 h-4 w-24 rounded-full bg-black/55 blur-md sm:w-32"
                />
              </div>
            </div>
          )}
        </div>

        {/* Subtle progress caption at bottom */}
        <p className="mt-8 text-[11px] font-medium tracking-[0.24em] text-amber-200/70 uppercase">
          {phase === "entrance" && "Welcome to Sekar Swiss"}
          {phase === "running" && "Opening the doors of fine printing…"}
          {phase === "pushing" && "A warm welcome awaits…"}
          {(phase === "opening" || phase === "reveal") && "Entering Serkar Swiss Printers"}
          {phase === "exiting" && "Welcome"}
        </p>
      </div>
    </div>
  );
}

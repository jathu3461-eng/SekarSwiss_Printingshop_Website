"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FastForward, Sparkles, Volume2, VolumeX } from "lucide-react";
import { IntroAudioEngine } from "./WelcomeIntroAudio";

export const REPLAY_INTRO_EVENT = "sekar:replay-intro";

type Phase = "entrance" | "running" | "pushing" | "opening" | "reveal" | "craft" | "finale" | "exiting";

const TOTAL_DURATION_MS = 60000;

// In-memory flag only: plays FIRST every time a customer opens or refreshes the website,
// while avoiding re-triggering during internal client-side navigation back to Home.
let playedOnThisLoad = false;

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
  tint: "gold" | "crimson";
};

export function WelcomeIntro() {
  // Start visible immediately on fresh page load so there is zero flash of homepage before the intro
  const [visible, setVisible] = useState(() => !playedOnThisLoad);
  const [phase, setPhase] = useState<Phase>("entrance");
  const [muted, setMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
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
    playedOnThisLoad = true;
    setPhase("exiting");
    audioRef.current?.stop();
    setAudioBlocked(false);
    const id = window.setTimeout(() => {
      setVisible(false);
    }, 700);
    timersRef.current.push(id);
  }, [clearTimers]);

  const startSequence = useCallback(
    (isReduced: boolean) => {
      clearTimers();
      setVisible(true);
      setMuted(false);

      if (!audioRef.current) {
        audioRef.current = new IntroAudioEngine();
      }
      audioRef.current.stopSpeech();

      if (isReduced) {
        setPhase("finale");
        audioRef.current.speakAd(
          "Welcome to the best printing shop! Serkar Swiss Printers. Where quality, creativity, and perfection come together. Your ideas, our creativity!",
        );
        timersRef.current.push(window.setTimeout(finishIntro, 4500));
        return;
      }

      // Start auspicious welcome music immediately (sound & voice ALWAYS ON by default)
      audioRef.current.setStateListener((running) => {
        if (running) setAudioBlocked(false);
      });
      const started = audioRef.current.start();
      setAudioBlocked(!started);

      // Pre-warm speech voices list so the best natural voice is ready immediately
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
      }

      // Full 1-Minute (60-second) 3D cinematic welcome film with FAST bell-ring door opening:
      //  0.0s -  0.15s: Grand crimson-gold doorway, Hanging Golden Temple Bell & Baby Ganesha ready (music ON)
      //  0.15s - 2.2s : Baby Ganesha walks briskly up to the Golden Temple Bell + opening voice greeting
      //  2.2s -  3.1s : Baby Ganesha reaches up & RINGS the Golden Temple Bell (double bronze chime + swing + waves!)
      //  3.1s -  4.4s : Carved 3D double doors swing wide open RIGHT ON the bell ring!
      //  4.2s - 21.0s : Luxury Banner 1 (SERKAR SWISS PRINTERS — A World of Beautiful Impressions) + Slow Voiceover 1
      // 21.0s - 40.0s : Luxury Banner 2 (25+ Years in Switzerland — Crafted With Royal Precision) + Slow Voiceover 2
      // 40.0s - 59.0s : Luxury Banner 3 (Grand Finale: Best Printing Shop + Your Ideas, Our Creativity!) + Slow Voiceover 3
      // 59.0s - 60.0s : Smooth 3D zoom-through into existing homepage
      setPhase("entrance");
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("running");
          audioRef.current?.speakAd("Welcome to Serkar Swiss Printers!");
        }, 150),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("pushing");
          audioRef.current?.playTempleBell();
        }, 2200),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("opening");
          audioRef.current?.fadeOutMusicForVoice();
        }, 3100),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("reveal");
          audioRef.current?.speakAd(
            "Welcome to... Serkar Swiss Printers. A world of beautiful impressions... where every print tells a story, crafted with elegance, warmth, and timeless beauty.",
          );
        }, 4200),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("craft");
          audioRef.current?.speakAd(
            "Over twenty five years of trusted printing excellence in Switzerland... Crafting luxury wedding invitations, birthday cards, arangetram programs, flyers, banners, visiting cards, gift bags, books, and custom prints with royal precision.",
          );
        }, 21000),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("finale");
          audioRef.current?.speakAd(
            "Welcome to the best printing shop! Where quality, creativity, and perfection come together... Your ideas, our creativity! We are honoured to bring your celebrations and business vision to life.",
          );
        }, 40000),
      );
      timersRef.current.push(window.setTimeout(finishIntro, 59000));
    },
    [clearTimers, finishIntro],
  );

  // Always play first on fresh website open + listen for Replay button
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);

    if (!playedOnThisLoad) {
      playedOnThisLoad = true;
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

  // Body scroll lock, Escape key to skip, and auto-unlock audio on first pointer/key interaction if browser suspended autoplay
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const unlockAudioNow = () => {
      if (!muted && audioBlocked) {
        void audioRef.current?.resumeIfSuspended().then((ok) => {
          if (ok) {
            setAudioBlocked(false);
            const cur = phaseRef.current;
            if (cur === "pushing") {
              audioRef.current?.playTempleBell();
            } else if (cur === "reveal") {
              audioRef.current?.speakAd(
                "Welcome to... Serkar Swiss Printers. A world of beautiful impressions... where every print tells a story.",
              );
            } else if (cur === "craft") {
              audioRef.current?.speakAd(
                "Over twenty five years of trusted printing excellence in Switzerland... Crafting wedding invitations, birthday cards, flyers, gift bags, and custom prints with perfection.",
              );
            } else if (cur === "finale") {
              audioRef.current?.speakAd(
                "Welcome to the best printing shop! Where quality, creativity, and perfection come together... Your ideas, our creativity!",
              );
            } else {
              audioRef.current?.speakAd("Welcome to Serkar Swiss Printers!");
            }
          }
        });
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        finishIntro();
        return;
      }
      unlockAudioNow();
    };
    const onPointer = () => {
      unlockAudioNow();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("touchstart", onPointer, { passive: true });
    window.addEventListener("click", onPointer);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("touchstart", onPointer);
      window.removeEventListener("click", onPointer);
    };
  }, [visible, finishIntro, muted, audioBlocked]);

  // Floating golden & warm-crimson sparkle particle system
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
        const speed = 0.4 + Math.random() * 1.2;
        return {
          x: w / 2 + (Math.random() - 0.5) * 140,
          y: h / 2 + (Math.random() - 0.5) * 160,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          size: 1.6 + Math.random() * 3.4,
          alpha: 0.5 + Math.random() * 0.5,
          twinkle: 0.02 + Math.random() * 0.04,
          phase: Math.random() * Math.PI * 2,
          star: Math.random() > 0.5,
          tint: Math.random() > 0.8 ? "crimson" : "gold",
        };
      }
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.22 - Math.random() * 0.45,
        size: 1.2 + Math.random() * 2.5,
        alpha: 0.28 + Math.random() * 0.5,
        twinkle: 0.015 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
        star: Math.random() > 0.7,
        tint: "gold",
      };
    };

    const particles: Particle[] = Array.from({ length: 38 }, () => spawn(false));
    let burstAdded = false;

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const curPhase = phaseRef.current;
      if ((curPhase === "opening" || curPhase === "reveal" || curPhase === "finale") && !burstAdded) {
        burstAdded = true;
        for (let i = 0; i < 48; i++) particles.push(spawn(true));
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
          ctx.fillStyle = p.tint === "crimson" ? "#fda4af" : "#fde68a";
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
          if (p.tint === "crimson") {
            grad.addColorStop(0, "rgba(255, 228, 230, 1)");
            grad.addColorStop(0.5, "rgba(254, 0, 0, 0.55)");
            grad.addColorStop(1, "rgba(184, 0, 0, 0)");
          } else {
            grad.addColorStop(0, "rgba(255, 244, 200, 1)");
            grad.addColorStop(0.45, "rgba(246, 211, 101, 0.78)");
            grad.addColorStop(1, "rgba(212, 175, 55, 0)");
          }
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
    if (muted || audioBlocked) {
      const started = audioRef.current.start();
      setMuted(false);
      setAudioBlocked(!started);
      if (phase === "reveal" || phase === "craft" || phase === "finale") {
        audioRef.current.fadeOutMusicForVoice();
        audioRef.current.speakAd(
          phase === "reveal"
            ? "Welcome to... Serkar Swiss Printers. A world of beautiful impressions... where every print tells a story."
            : phase === "craft"
              ? "Over twenty five years of trusted printing excellence in Switzerland... Crafting wedding invitations, birthday cards, flyers, gift bags, and custom prints with perfection."
              : "Where quality, creativity, and perfection come together... Your ideas, our creativity!",
        );
      }
    } else {
      audioRef.current.stop();
      setMuted(true);
      setAudioBlocked(false);
    }
  }

  if (!visible) return null;

  const doorsOpen =
    phase === "opening" || phase === "reveal" || phase === "craft" || phase === "finale" || phase === "exiting";
  const showBrandReveal = phase === "reveal";
  const showCraftBanner = phase === "craft";
  const showFinale = phase === "finale" || phase === "exiting";
  const isExiting = phase === "exiting";

  // Fast, joyful Baby Ganesha temple-bell choreography:
  // 1. Starts immediately visible on the right courtyard path
  // 2. Walks briskly (2.05s) right up under the hanging Golden Temple Bell
  // 3. Reaches up & rings the Golden Temple Bell (triggers instant 3D door opening!)
  // 4. Glides gracefully beside the open doorway to bless the welcome banners
  const ganeshaContainerStyle: React.CSSProperties =
    phase === "entrance"
      ? {
          transform: "translate3d(38vw, 18px, 0) scale(0.84)",
          opacity: 1,
        }
      : phase === "running"
        ? {
            transform: "translate3d(0vw, -8px, 0) scale(1.06)",
            opacity: 1,
            transition: "transform 2.05s cubic-bezier(0.32, 0, 0.58, 1)",
          }
        : phase === "pushing"
          ? {
              transform: "translate3d(0vw, -24px, 0) scale(1.12)",
              opacity: 1,
              transition: "transform 0.35s ease-out",
            }
          : phase === "opening"
            ? {
                transform: "translate3d(34vw, 18px, 0) scale(0.84)",
                opacity: 1,
                transition: "transform 1.15s cubic-bezier(0.22, 1, 0.36, 1)",
              }
            : {
                transform: "translate3d(35vw, 22px, 0) scale(0.82)",
                opacity: isExiting ? 0 : 0.96,
                transition: "transform 0.9s ease-out, opacity 0.6s ease-out",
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
          "radial-gradient(ellipse at 50% 42%, #990000 0%, #520006 48%, #220003 100%)",
      }}
    >
      {/* SEKAR SWISS Royal Crimson & Warm Golden Ambience */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: doorsOpen ? 1 : 0.45,
          background:
            "radial-gradient(circle at 50% 48%, rgba(255, 242, 204, 0.94) 0%, rgba(254, 180, 60, 0.48) 28%, rgba(224, 0, 0, 0.36) 56%, rgba(45, 0, 4, 0) 82%)",
        }}
      />

      {/* Golden light rays expanding as doors swing open */}
      {doorsOpen && !reducedMotion && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(253,230,138,0.18) 14deg, transparent 32deg, rgba(254,0,0,0.14) 52deg, transparent 74deg, rgba(253,230,138,0.2) 98deg, transparent 122deg, rgba(251,191,36,0.16) 150deg, transparent 180deg, rgba(253,230,138,0.18) 210deg, transparent 240deg, rgba(254,0,0,0.12) 275deg, transparent 310deg, rgba(253,230,138,0.18) 340deg, transparent 360deg)",
            animation: "intro-light-rays 8s ease-out forwards",
          }}
        />
      )}

      {/* Floating golden particles canvas */}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-40 h-full w-full" />

      {/* Top Controls: Mute/Unmute Music + Skip Intro */}
      <div className="absolute right-4 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleAudio}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-[#3d0000]/75 px-3.5 py-2 text-xs font-semibold text-amber-100 backdrop-blur-md transition hover:border-amber-300 hover:bg-[#5c0000]/90"
          aria-label={muted ? "Unmute background music" : "Mute background music"}
        >
          {muted || audioBlocked ? (
            <VolumeX className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          )}
          <span>
            {muted ? "Voice Off" : audioBlocked ? "Tap for Voice" : "Voice On"}
          </span>
        </button>
        <button
          type="button"
          onClick={finishIntro}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/65 bg-gradient-to-r from-[#b80000]/90 to-[#e00000]/90 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-amber-200 hover:from-amber-400 hover:to-amber-500 hover:text-[#3b0008]"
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
            width: "min(92vw, 620px)",
            height: "min(70vh, 560px)",
            perspective: "1800px",
          }}
        >
          {/* Decorative Crimson & Gold Wedding-Stationery Floral Arch Toran (Top) */}
          <svg
            aria-hidden
            viewBox="0 0 600 84"
            className="pointer-events-none absolute -top-9 left-1/2 z-40 w-[108%] -translate-x-1/2 drop-shadow-[0_8px_18px_rgba(0,0,0,0.65)] transition-opacity duration-700"
            fill="none"
          >
            <defs>
              <linearGradient id="toranGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d97706" />
                <stop offset="30%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="70%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
            <path d="M18 18 Q105 62 195 26 Q300 72 405 26 Q495 62 582 18" stroke="url(#toranGold)" strokeWidth="4.4" strokeLinecap="round" />
            <path d="M36 22 Q115 52 195 30 Q300 62 405 30 Q485 52 564 22" stroke="#ffe4e6" strokeOpacity="0.8" strokeWidth="1.6" strokeDasharray="3 6" />
            {[105, 195, 300, 405, 495].map((cx, i) => {
              const cy = i === 2 ? 52 : i % 2 === 0 ? 44 : 30;
              const r = i === 2 ? 12 : 8;
              return (
                <g key={cx}>
                  <circle cx={cx} cy={cy} r={r} fill="url(#toranGold)" />
                  <circle cx={cx} cy={cy} r={r * 0.5} fill="#fe0000" />
                  <circle cx={cx} cy={cy} r={r * 0.22} fill="#fff7ed" />
                  <line x1={cx} y1={cy + r} x2={cx} y2={cy + r + (i === 2 ? 16 : 10)} stroke="url(#toranGold)" strokeWidth="1.6" />
                  <circle cx={cx} cy={cy + r + (i === 2 ? 18 : 12)} r="3.2" fill="#fde68a" />
                </g>
              );
            })}
          </svg>

          {/* Large Hanging Ornate Golden Temple Bell (கோயில் மணி) hanging right down to Baby Ganesha's reach */}
          <div
            className={`pointer-events-none absolute top-0 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center transition-all duration-700 ${
              doorsOpen ? "-translate-y-24 opacity-0" : "translate-y-0 opacity-100"
            }`}
          >
            {/* Bright golden impact burst & expanding soundwave ripples when Baby Ganesha rings the bell */}
            {phase === "pushing" && !reducedMotion && (
              <>
                <span
                  aria-hidden
                  className="absolute top-[112px] h-28 w-28 rounded-full bg-amber-300/45 blur-xl"
                />
                <span
                  aria-hidden
                  className="absolute top-[120px] h-16 w-16 rounded-full border-[3px] border-amber-200"
                  style={{ animation: "bell-wave-pulse 0.85s ease-out infinite" }}
                />
                <span
                  aria-hidden
                  className="absolute top-[120px] h-16 w-16 rounded-full border-[2.5px] border-amber-300/85"
                  style={{ animation: "bell-wave-pulse 0.85s ease-out 0.28s infinite" }}
                />
                <span
                  aria-hidden
                  className="absolute top-[120px] h-16 w-16 rounded-full border-2 border-yellow-100/70"
                  style={{ animation: "bell-wave-pulse 0.85s ease-out 0.56s infinite" }}
                />
              </>
            )}
            <svg
              aria-hidden
              viewBox="0 0 110 230"
              className="h-48 w-24 origin-top drop-shadow-[0_12px_22px_rgba(0,0,0,0.75)] sm:h-56 sm:w-28"
              style={{
                animation:
                  phase === "pushing" && !reducedMotion
                    ? "temple-bell-swing 0.85s ease-in-out infinite"
                    : undefined,
              }}
              fill="none"
            >
              <defs>
                <linearGradient id="templeBellGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fef9c3" />
                  <stop offset="30%" stopColor="#fbbf24" />
                  <stop offset="68%" stopColor="#b45309" />
                  <stop offset="100%" stopColor="#fde047" />
                </linearGradient>
                <linearGradient id="bellRopeCrimson" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="50%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
              {/* Long ornate hanging golden chain from top of archway */}
              <line x1="55" y1="0" x2="55" y2="74" stroke="#fde68a" strokeWidth="4.2" strokeDasharray="7 3" />
              {/* Decorative golden lotus hook */}
              <circle cx="55" cy="78" r="9" stroke="url(#templeBellGold)" strokeWidth="3.5" fill="#7c2d12" />
              {/* Large Ornate Temple Bell Dome */}
              <path
                d="M55 85 C34 88 23 110 18 142 L10 154 C10 159 15 162 22 162 L88 162 C95 162 100 159 100 154 L92 142 C87 110 76 88 55 85 Z"
                fill="url(#templeBellGold)"
                stroke="#fef3c7"
                strokeWidth="2"
              />
              {/* Engraved temple bands on bell */}
              <path d="M23 132 Q55 139 87 132" stroke="#7c2d12" strokeWidth="2.8" strokeOpacity="0.7" />
              <path d="M18 146 Q55 153 92 146" stroke="#fef9c3" strokeWidth="2.2" strokeOpacity="0.9" />
              {/* Bell clapper */}
              <circle cx="55" cy="169" r="9" fill="#fde047" stroke="#92400e" strokeWidth="2" />
              {/* Hanging Crimson & Gold Silk Pull-Tassel right at Baby Ganesha's hand level */}
              <line x1="55" y1="178" x2="55" y2="210" stroke="url(#bellRopeCrimson)" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="55" cy="215" r="7" fill="#dc2626" stroke="#fde047" strokeWidth="2" />
            </svg>
          </div>

          {/* Outer Ornate Crimson & Gold Doorway Frame */}
          <div
            className="relative h-full w-full overflow-hidden rounded-t-[36px] border-[3px] border-amber-300/85 bg-[#2a0004] shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_75px_rgba(254,0,0,0.38),0_0_45px_rgba(251,191,36,0.3)]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Radiant Warm Crimson-Gold Sanctuary Backdrop Behind Doors */}
            <div
              aria-hidden
              className="absolute inset-0 transition-opacity duration-1000"
              style={{
                opacity: doorsOpen ? 1 : 0.25,
                background:
                  "radial-gradient(ellipse at 50% 45%, #fff9ed 0%, #fde68a 38%, #c80000 80%, #5c0000 100%)",
              }}
            />

            {/* Scene 3A (Act 4): Luxury Royal Invitation-Style Brand Banner */}
            <div
              className={`absolute inset-0 z-10 flex items-center justify-center p-4 sm:p-7 transition-all duration-1000 ${
                showBrandReveal ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-amber-400/90 bg-gradient-to-b from-[#fffdf8] via-[#fff7ea] to-[#fdecc8] p-5 text-center shadow-[0_24px_60px_rgba(92,0,0,0.45)] sm:p-8">
                {/* Inner luxury gold hairline frame */}
                <div aria-hidden className="pointer-events-none absolute inset-2 rounded-xl border border-amber-500/45" />
                {/* Top Royal Crimson Ribbon */}
                <div className="relative mx-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8a0000] via-[#e00000] to-[#8a0000] px-4 py-1 text-[10px] font-bold tracking-[0.22em] text-amber-200 uppercase shadow sm:text-[11px]">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  A World of Beautiful Impressions
                  <Sparkles className="h-3 w-3 text-amber-300" />
                </div>

                <p
                  className="relative mt-4 font-serif text-sm font-semibold tracking-[0.28em] text-[#b45309] uppercase sm:text-base"
                  style={{
                    transition: "opacity 0.8s ease 0.25s, transform 0.8s ease 0.25s",
                    opacity: showBrandReveal ? 1 : 0,
                    transform: showBrandReveal ? "translateY(0)" : "translateY(12px)",
                  }}
                >
                  Welcome to
                </p>

                <h1
                  className="relative mt-1.5 bg-clip-text font-serif text-3xl font-extrabold leading-tight tracking-[0.05em] text-transparent sm:text-5xl"
                  style={{
                    backgroundImage:
                      "linear-gradient(120deg, #7a0000 0%, #e00000 25%, #d97706 50%, #fe0000 75%, #7a0000 100%)",
                    backgroundSize: "220% 220%",
                    animation: showBrandReveal && !reducedMotion ? "intro-gold-shimmer 4s ease infinite" : undefined,
                    transition: "opacity 0.9s ease 0.45s, transform 0.9s ease 0.45s",
                    opacity: showBrandReveal ? 1 : 0,
                    transform: showBrandReveal ? "translateY(0) scale(1)" : "translateY(16px) scale(0.95)",
                  }}
                >
                  SERKAR SWISS
                  <span className="block text-xl tracking-[0.22em] sm:text-3xl">PRINTERS</span>
                </h1>

                <div
                  className="relative my-4 flex items-center justify-center gap-3"
                  style={{
                    transition: "opacity 0.8s ease 0.75s",
                    opacity: showBrandReveal ? 1 : 0,
                  }}
                >
                  <span className="h-[1.5px] w-14 bg-gradient-to-r from-transparent to-[#e00000]" />
                  <span className="text-sm text-[#d97706]" aria-hidden>❖</span>
                  <span className="h-[1.5px] w-14 bg-gradient-to-l from-transparent to-[#e00000]" />
                </div>

                <p
                  className="relative font-serif text-sm font-semibold italic tracking-[0.08em] text-[#5c0000] sm:text-base"
                  style={{
                    transition: "opacity 0.8s ease 0.95s, transform 0.8s ease 0.95s",
                    opacity: showBrandReveal ? 1 : 0,
                    transform: showBrandReveal ? "translateY(0)" : "translateY(10px)",
                  }}
                >
                  Where Every Print Tells a Story
                </p>
              </div>
            </div>

            {/* Scene 3B (Act 6): Luxury Craft & 25+ Years Heritage Banner */}
            <div
              className={`absolute inset-0 z-10 flex items-center justify-center p-4 sm:p-7 transition-all duration-1000 ${
                showCraftBanner ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-amber-400/95 bg-gradient-to-b from-[#fffdf8] via-[#fff7ea] to-[#fdecc8] p-5 text-center shadow-[0_24px_60px_rgba(92,0,0,0.45)] sm:p-8">
                <div aria-hidden className="pointer-events-none absolute inset-2 rounded-xl border border-amber-500/45" />
                <span className="relative inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8a0000] via-[#e00000] to-[#8a0000] px-4 py-1 text-[10px] font-bold tracking-[0.2em] text-amber-200 uppercase shadow sm:text-[11px]">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  25+ Years in Switzerland
                </span>
                <h2 className="relative mt-4 font-serif text-2xl font-extrabold text-[#7a0000] sm:text-3xl">
                  Crafted With Royal Precision
                </h2>
                <p className="relative mx-auto mt-2.5 max-w-md font-serif text-sm font-medium leading-relaxed text-[#4a0404] sm:text-base">
                  Trusted by families &amp; businesses across Switzerland for timeless prints &amp; luxury finishing.
                </p>
                <div className="relative mt-4 flex flex-wrap items-center justify-center gap-2">
                  {[
                    "Wedding Invitations",
                    "Birthday Cards",
                    "Arangetram",
                    "Flyers & Banners",
                    "Visiting Cards",
                    "Gift Bags",
                    "Books & Kalvettu",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-amber-400/70 bg-white/90 px-3 py-1 text-[11px] font-bold text-[#7a0000] shadow-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Scene 3C (Act 7): Luxury Royal Grand Finale Banner */}
            <div
              className={`absolute inset-0 z-10 flex items-center justify-center p-4 sm:p-7 transition-all duration-1000 ${
                showFinale ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-amber-400/95 bg-gradient-to-b from-[#fffdf8] via-[#fff6e6] to-[#fde8be] p-5 text-center shadow-[0_26px_65px_rgba(92,0,0,0.5)] sm:p-8">
                {/* Inner luxury gold hairline frame */}
                <div aria-hidden className="pointer-events-none absolute inset-2 rounded-xl border border-amber-500/45" />

                <span
                  className="relative inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-gradient-to-r from-[#8a0000] via-[#e00000] to-[#8a0000] px-4 py-1 text-[10px] font-bold tracking-[0.2em] text-amber-200 uppercase shadow-md sm:text-[11px]"
                  style={{
                    transition: "opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s",
                    opacity: showFinale ? 1 : 0,
                    transform: showFinale ? "translateY(0)" : "translateY(10px)",
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  SERKAR SWISS PRINTERS
                </span>

                <h2
                  className="relative mt-4 font-serif text-2xl font-extrabold leading-snug text-[#7a0000] sm:text-3xl md:text-4xl"
                  style={{
                    transition: "opacity 0.85s ease 0.3s, transform 0.85s ease 0.3s",
                    opacity: showFinale ? 1 : 0,
                    transform: showFinale ? "translateY(0)" : "translateY(14px)",
                  }}
                >
                  Welcome to the Best Printing Shop!
                </h2>

                <p
                  className="relative mx-auto mt-3 max-w-md font-serif text-sm font-medium leading-relaxed text-[#4a0404] sm:text-base md:text-lg"
                  style={{
                    transition: "opacity 0.85s ease 0.6s, transform 0.85s ease 0.6s",
                    opacity: showFinale ? 1 : 0,
                    transform: showFinale ? "translateY(0)" : "translateY(12px)",
                  }}
                >
                  Where <span className="font-bold text-[#c80000]">Quality</span>,{" "}
                  <span className="font-bold text-[#b45309]">Creativity</span> &amp;{" "}
                  <span className="font-bold text-[#c80000]">Perfection</span> Come Together.
                </p>

                <div
                  className="relative my-4 flex items-center justify-center gap-3"
                  style={{
                    transition: "opacity 0.8s ease 0.85s",
                    opacity: showFinale ? 1 : 0,
                  }}
                >
                  <span className="h-[1.5px] w-14 bg-gradient-to-r from-transparent to-[#d97706]" />
                  <span className="text-base text-[#e00000]" aria-hidden>✦</span>
                  <span className="h-[1.5px] w-14 bg-gradient-to-l from-transparent to-[#d97706]" />
                </div>

                {/* Highlighted Royal Crimson-Gold Signature Pill */}
                <div
                  className="relative mx-auto inline-flex items-center justify-center rounded-xl border border-amber-300/90 bg-gradient-to-r from-[#8a0000] via-[#e00000] to-[#990000] px-5 py-2.5 shadow-lg"
                  style={{
                    transition: "opacity 0.9s ease 1.05s, transform 0.9s ease 1.05s",
                    opacity: showFinale ? 1 : 0,
                    transform: showFinale ? "translateY(0) scale(1)" : "translateY(12px) scale(0.95)",
                  }}
                >
                  <p className="font-serif text-base font-extrabold tracking-wide text-amber-200 sm:text-xl md:text-2xl">
                    Your Ideas, Our Creativity! <span className="inline-block animate-pulse text-white">❤️</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Golden seam light glow right before doors open */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-5 -translate-x-1/2 transition-all duration-500"
              style={{
                opacity: phase === "pushing" ? 1 : phase === "running" ? 0.6 : doorsOpen ? 0 : 0.35,
                background:
                  "linear-gradient(180deg, transparent 0%, rgba(254,240,138,0.98) 50%, transparent 100%)",
                filter: "blur(6px)",
              }}
            />

            {/* Golden handle glow right on the brass ring handles (kampi) when Baby Ganesha grasps them */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700"
              style={{
                width: phase === "pushing" ? "110px" : "44px",
                height: phase === "pushing" ? "110px" : "44px",
                opacity: phase === "pushing" ? 0.95 : phase === "running" ? 0.3 : 0,
                background:
                  "radial-gradient(circle, rgba(255,251,235,0.95) 0%, rgba(253,224,71,0.7) 40%, rgba(245,158,11,0) 75%)",
                filter: "blur(6px)",
              }}
            />

            {/* LEFT 3D Carved Wooden Door Leaf */}
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden border-r border-amber-500/40 shadow-[inset_-12px_0_24px_rgba(0,0,0,0.45)]"
              style={{
                transformOrigin: "left center",
                transform: doorsOpen ? "rotateY(-118deg)" : "rotateY(0deg)",
                transition: reducedMotion ? "opacity 0.4s ease" : "transform 1.3s cubic-bezier(0.22, 1, 0.36, 1)",
                opacity: reducedMotion && doorsOpen ? 0 : 1,
                backfaceVisibility: "hidden",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/intro/carved-door.jpg" alt="" className="h-full w-full object-cover" />
              <div
                className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-amber-400/15 transition-opacity duration-1000"
                style={{ opacity: doorsOpen ? 0.65 : 0.25 }}
              />
            </div>

            {/* RIGHT 3D Carved Wooden Door Leaf */}
            <div
              aria-hidden
              className="absolute inset-y-0 right-0 z-20 w-1/2 overflow-hidden border-l border-amber-500/40 shadow-[inset_12px_0_24px_rgba(0,0,0,0.45)]"
              style={{
                transformOrigin: "right center",
                transform: doorsOpen ? "rotateY(118deg)" : "rotateY(0deg)",
                transition: reducedMotion ? "opacity 0.4s ease" : "transform 1.3s cubic-bezier(0.22, 1, 0.36, 1)",
                opacity: reducedMotion && doorsOpen ? 0 : 1,
                backfaceVisibility: "hidden",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/intro/carved-door.jpg" alt="" className="h-full w-full -scale-x-100 object-cover" />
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
                ? "radial-gradient(ellipse, rgba(253,230,138,0.68) 0%, rgba(224,0,0,0.28) 50%, transparent 75%)"
                : "radial-gradient(ellipse, rgba(0,0,0,0.85) 0%, transparent 75%)",
            }}
          />

          {/* Scene 2 & Blessing Host: Adorable 3D Baby Lord Ganesha */}
          {!reducedMotion && (
            <div
              className="pointer-events-none absolute bottom-1 left-1/2 z-30 -translate-x-1/2 sm:bottom-3"
              style={ganeshaContainerStyle}
            >
              <div className="relative flex flex-col items-center">
                {/* Warm radiant golden aura behind Baby Ganesha */}
                <div
                  aria-hidden
                  className="absolute inset-1 rounded-full blur-2xl"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(254,240,138,0.75) 0%, rgba(251,191,36,0.3) 55%, transparent 75%)",
                  }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/intro/baby-ganesha.png"
                  alt="Baby Lord Ganesha welcoming you to Serkar Swiss Printers"
                  className="relative w-44 select-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)] sm:w-56 md:w-64"
                  style={{
                    animation:
                      phase === "running"
                        ? "ganesha-run-bounce 0.9s ease-in-out infinite"
                        : phase === "pushing"
                          ? "ganesha-ring-bell 0.85s ease-in-out forwards"
                          : doorsOpen
                            ? "ganesha-blessing-float 3.6s ease-in-out infinite"
                            : undefined,
                  }}
                />
                {/* Synchronized ground contact shadow under Baby Ganesha's feet */}
                <div
                  aria-hidden
                  className="-mt-3 h-4 w-28 rounded-full bg-black/60 blur-md sm:w-40"
                  style={{
                    animation:
                      phase === "running"
                        ? "ganesha-shadow-bounce 1.35s ease-in-out infinite"
                        : undefined,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Subtle progress bar + caption + autoplay sound helper */}
        <div className="mt-7 flex w-full max-w-xs flex-col items-center gap-2">
          {audioBlocked && !muted && (
            <button
              type="button"
              onClick={toggleAudio}
              className="mb-1 inline-flex animate-pulse items-center gap-2 rounded-full border border-amber-300 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-4 py-1.5 text-xs font-extrabold text-[#4a0404] shadow-[0_0_24px_rgba(251,191,36,0.65)] transition hover:scale-105"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Tap Anywhere for Voice &amp; Bell Sound</span>
            </button>
          )}
          {!reducedMotion && (
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#fe0000] via-amber-300 to-amber-500"
                style={{
                  width:
                    phase === "entrance"
                      ? "5%"
                      : phase === "running"
                        ? "20%"
                        : phase === "pushing"
                          ? "28%"
                          : phase === "opening"
                            ? "36%"
                            : phase === "reveal"
                              ? "56%"
                              : phase === "craft"
                                ? "76%"
                                : "100%",
                  transition: `width ${TOTAL_DURATION_MS / 7}ms linear`,
                }}
              />
            </div>
          )}
          <p className="text-[11px] font-medium tracking-[0.22em] text-amber-200/85 uppercase">
            {phase === "entrance" && "Welcome to Sekar Swiss"}
            {phase === "running" && "Opening the doors of fine printing…"}
            {phase === "pushing" && "Ringing the temple bell…"}
            {phase === "opening" && "Entering Serkar Swiss Printers"}
            {phase === "reveal" && "Where Every Print Tells a Story"}
            {phase === "craft" && "25+ Years of Swiss Print Excellence"}
            {(phase === "finale" || phase === "exiting") && "Your Ideas, Our Creativity!"}
          </p>
        </div>
      </div>
    </div>
  );
}

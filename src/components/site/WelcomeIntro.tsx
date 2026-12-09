"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FastForward, Sparkles, Volume2, VolumeX } from "lucide-react";
import { IntroAudioEngine } from "./WelcomeIntroAudio";

export const REPLAY_INTRO_EVENT = "sekar:replay-intro";
const SESSION_KEY = "sekar_swiss_temple_intro_seen";

type Phase = "doors" | "bell" | "opening" | "ganesha" | "welcome" | "exiting";

const TOTAL_DURATION_MS = 16000;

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
  const [phase, setPhase] = useState<Phase>("doors");
  // Strictly optional audio: starts OFF and activates ONLY after user interaction
  const [soundOn, setSoundOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<IntroAudioEngine | null>(null);
  const timersRef = useRef<number[]>([]);
  const phaseRef = useRef<Phase>("doors");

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
      // ignore storage errors in private browsing
    }
    setPhase("exiting");
    audioRef.current?.stop();
    setSoundOn(false);
    const id = window.setTimeout(() => {
      setVisible(false);
    }, 1200);
    timersRef.current.push(id);
  }, [clearTimers]);

  const startSequence = useCallback(
    (isReduced: boolean) => {
      clearTimers();
      setVisible(true);

      if (!audioRef.current) {
        audioRef.current = new IntroAudioEngine();
      }

      if (isReduced) {
        setPhase("welcome");
        timersRef.current.push(window.setTimeout(finishIntro, 4200));
        return;
      }

      // 6-Scene Grand South Indian Golden Temple Cinematic Sequence (16 seconds):
      // Scene 1 (0.0s - 1.5s) : Grand Antique Golden Temple Doors
      // Scene 2 (1.5s - 3.8s) : Hanging Golden Temple Bell swings & rings (synced with bell sound)
      // Scene 3 (3.8s - 6.8s) : Golden Temple Doors slowly open INWARD revealing golden sanctum + light rays
      // Scene 4 (5.6s - 9.0s) : Adorable 3D Golden Baby Lord Ganesha emerges in center with Abhaya Mudra blessing
      // Scene 5 (8.6s - 14.6s): Tamil Welcome ("வணக்கம்!" + "எங்கள் இல்லத்திற்கு உங்களை அன்புடன் வரவேற்கிறோம்!") & SERKAR SWISS PRINTERS
      // Scene 6 (14.6s - 16.0s): Warm golden light fills screen & gently dissolves into homepage
      setPhase("doors");
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("bell");
          audioRef.current?.playTempleBell();
        }, 1500),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("opening");
          audioRef.current?.playDoorOpenMagic();
        }, 3800),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("ganesha");
        }, 5600),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase("welcome");
          audioRef.current?.playRevealSwell();
        }, 8600),
      );
      timersRef.current.push(window.setTimeout(finishIntro, 14600));
    },
    [clearTimers, finishIntro],
  );

  // Show once per browser session + listen for homepage Replay Intro button
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);

    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }

    if (!seen) {
      startSequence(prefersReduced);
    }

    const onReplay = () => {
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch {
        // ignore
      }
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

  // Floating golden dust & divine temple sparkle particles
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
          x: w / 2 + (Math.random() - 0.5) * 160,
          y: h / 2 + (Math.random() - 0.5) * 180,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.3,
          size: 1.5 + Math.random() * 3.2,
          alpha: 0.5 + Math.random() * 0.5,
          twinkle: 0.02 + Math.random() * 0.04,
          phase: Math.random() * Math.PI * 2,
          star: Math.random() > 0.55,
        };
      }
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.18 - Math.random() * 0.42,
        size: 1.1 + Math.random() * 2.4,
        alpha: 0.25 + Math.random() * 0.48,
        twinkle: 0.015 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
        star: Math.random() > 0.72,
      };
    };

    const particles: Particle[] = Array.from({ length: 42 }, () => spawn(false));
    let burstAdded = false;

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cur = phaseRef.current;
      if ((cur === "opening" || cur === "ganesha" || cur === "welcome") && !burstAdded) {
        burstAdded = true;
        for (let i = 0; i < 55; i++) particles.push(spawn(true));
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
          ctx.fillStyle = "#fef08a";
          const s = p.size * 2.1;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.3);
          grad.addColorStop(0, "rgba(255, 249, 219, 1)");
          grad.addColorStop(0.45, "rgba(246, 211, 101, 0.78)");
          grad.addColorStop(1, "rgba(212, 175, 55, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.3, 0, Math.PI * 2);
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

  function toggleSound() {
    if (!audioRef.current) {
      audioRef.current = new IntroAudioEngine();
    }
    if (!soundOn) {
      const ok = audioRef.current.start();
      if (ok) {
        setSoundOn(true);
        // Trigger contextual sound immediately so the user hears the temple atmosphere right away
        if (phase === "bell" || phase === "doors") {
          audioRef.current.playTempleBell();
        } else if (phase === "opening" || phase === "ganesha") {
          audioRef.current.playDoorOpenMagic();
        } else if (phase === "welcome") {
          audioRef.current.playRevealSwell();
        }
      }
    } else {
      audioRef.current.stop();
      setSoundOn(false);
    }
  }

  if (!visible) return null;

  const bellRinging = phase === "bell";
  const doorsOpen = phase === "opening" || phase === "ganesha" || phase === "welcome" || phase === "exiting";
  const showGanesha = phase === "ganesha" || phase === "welcome" || phase === "exiting";
  const showWelcome = phase === "welcome" || phase === "exiting";
  const isExiting = phase === "exiting";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Serkar Swiss Printers"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden transition-opacity duration-1000 ease-out ${
        isExiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{
        background: "radial-gradient(ellipse at 50% 45%, #231407 0%, #100803 55%, #050301 100%)",
      }}
    >
      {/* Scene 6: Warm Golden Light Bloom filling the screen during final cinematic transition */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-50 transition-opacity duration-1000 ease-in"
        style={{
          opacity: isExiting ? 0.96 : 0,
          background:
            "radial-gradient(circle at 50% 50%, #fffbeb 0%, #fde68a 42%, #d97706 100%)",
        }}
      />

      {/* Ambient Golden Temple Glow behind the doorway */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: doorsOpen ? 0.95 : 0.35,
          background:
            "radial-gradient(circle at 50% 48%, rgba(255, 241, 184, 0.72) 0%, rgba(217, 155, 38, 0.28) 38%, rgba(15, 8, 2, 0) 75%)",
        }}
      />

      {/* Volumetric Golden Light Rays emerging when the temple doors open */}
      {doorsOpen && !reducedMotion && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "conic-gradient(from 0deg at 50% 48%, transparent 0deg, rgba(254,240,138,0.22) 14deg, transparent 32deg, rgba(245,158,11,0.16) 54deg, transparent 76deg, rgba(254,240,138,0.24) 102deg, transparent 128deg, rgba(251,191,36,0.18) 156deg, transparent 184deg, rgba(254,240,138,0.22) 212deg, transparent 244deg, rgba(245,158,11,0.15) 276deg, transparent 312deg, rgba(254,240,138,0.22) 342deg, transparent 360deg)",
            animation: "intro-light-rays 9s ease-out forwards",
          }}
        />
      )}

      {/* Floating golden temple dust & sparkle particles */}
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-40 h-full w-full" />

      {/* Top Controls: Optional Temple Sound (starts only on click) + Skip Intro */}
      <div className="absolute right-4 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleSound}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition ${
            soundOn
              ? "border-amber-300/80 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35"
              : "border-amber-400/50 bg-black/65 text-amber-200 hover:border-amber-300 hover:bg-amber-950/70"
          }`}
          aria-label={soundOn ? "Mute temple sound" : "Enable temple bell and music"}
        >
          {soundOn ? (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-amber-300" />
          )}
          <span>{soundOn ? "Temple Sound On" : "Enable Sound"}</span>
        </button>
        <button
          type="button"
          onClick={finishIntro}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/65 bg-gradient-to-r from-[#78350f]/90 via-[#b45309]/90 to-[#92400e]/90 px-4 py-2 text-xs font-semibold text-amber-50 shadow-lg backdrop-blur-md transition hover:border-amber-200 hover:from-amber-400 hover:to-amber-500 hover:text-[#231002]"
        >
          <span>Skip Intro</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main 3D Cinematic Camera Stage */}
      <div
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-4 transition-transform duration-[3200ms] ease-out"
        style={{
          transform: reducedMotion
            ? "scale(1)"
            : isExiting
              ? "scale(1.16)"
              : doorsOpen
                ? "scale(1.05)"
                : "scale(1)",
        }}
      >
        {/* Grand South Indian Golden Temple Archway & Door Frame */}
        <div
          className="relative flex items-center justify-center"
          style={{
            width: "min(92vw, 680px)",
            height: "min(76vh, 610px)",
            perspective: "1800px",
          }}
        >
          {/* Ornamental Golden Temple Arch Crown (Top Gopuram Trim) */}
          <svg
            aria-hidden
            viewBox="0 0 640 70"
            className="pointer-events-none absolute -top-8 left-1/2 z-40 w-[106%] -translate-x-1/2 drop-shadow-[0_10px_22px_rgba(0,0,0,0.85)]"
            fill="none"
          >
            <defs>
              <linearGradient id="templeArchGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#92400e" />
                <stop offset="25%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#d97706" />
                <stop offset="75%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>
            <path
              d="M20 56 Q160 10 320 12 Q480 10 620 56"
              stroke="url(#templeArchGold)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M44 58 Q175 22 320 24 Q465 22 596 58"
              stroke="#fef08a"
              strokeOpacity="0.6"
              strokeWidth="1.8"
              strokeDasharray="4 6"
            />
            <circle cx="320" cy="14" r="9" fill="url(#templeArchGold)" />
            <circle cx="320" cy="14" r="4" fill="#fffbeb" />
          </svg>

          {/* SCENE 2 – Realistic 3D Hanging Golden South Indian Temple Bell (கோயில் மணி) */}
          <div
            className={`pointer-events-none absolute -top-4 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center transition-all duration-1000 ${
              showGanesha ? "-translate-y-12 scale-90 opacity-30" : "translate-y-0 scale-100 opacity-100"
            }`}
          >
            {/* Synchronized golden soundwave echo ripples when the bell rings */}
            {bellRinging && !reducedMotion && (
              <>
                <span
                  aria-hidden
                  className="absolute top-[68%] h-14 w-14 rounded-full border-2 border-amber-200/90"
                  style={{ animation: "bell-echo-ring 1.5s ease-out infinite" }}
                />
                <span
                  aria-hidden
                  className="absolute top-[68%] h-14 w-14 rounded-full border-2 border-amber-300/75"
                  style={{ animation: "bell-echo-ring 1.5s ease-out 0.45s infinite" }}
                />
                <span
                  aria-hidden
                  className="absolute top-[68%] h-14 w-14 rounded-full border border-yellow-100/60"
                  style={{ animation: "bell-echo-ring 1.5s ease-out 0.9s infinite" }}
                />
              </>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/intro/golden-temple-bell.png"
              alt="Traditional South Indian Golden Temple Bell"
              className="h-32 w-auto origin-top select-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)] sm:h-40"
              style={{
                animation: reducedMotion
                  ? undefined
                  : bellRinging
                    ? "temple-bell-ring 1.8s ease-in-out infinite"
                    : "temple-bell-breeze 4.2s ease-in-out infinite",
              }}
            />
          </div>

          {/* Outer Ornate Antique Gold Temple Sanctum Frame */}
          <div
            className="relative h-full w-full overflow-hidden rounded-t-[42px] border-[3px] border-amber-400/80 bg-[#0d0703] shadow-[0_35px_100px_rgba(0,0,0,0.95),0_0_70px_rgba(217,119,6,0.32)]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* SCENE 3 – Traditional South Indian Golden Temple Sanctuary Interior (revealed behind doors) */}
            <div
              aria-hidden
              className="absolute inset-0 transition-all duration-[2600ms] ease-out"
              style={{
                opacity: doorsOpen ? 1 : 0.15,
                transform: doorsOpen ? "scale(1.06)" : "scale(1)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/intro/golden-sanctuary-interior.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
              {/* Warm sanctum vignette & radiant center glow */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse at 50% 44%, rgba(255,248,220,0.34) 0%, rgba(180,83,9,0.22) 48%, rgba(10,5,1,0.78) 100%)",
                }}
              />
            </div>

            {/* SCENE 4 & 5 – Adorable 3D Golden Baby Lord Ganesha + Tamil Welcome & Brand Reveal */}
            <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-4 py-6 text-center sm:px-8">
              {/* Adorable Golden Baby Ganesha emerging in the center of the golden entrance */}
              <div
                className={`relative flex flex-col items-center transition-all duration-[1400ms] ease-out ${
                  showGanesha
                    ? showWelcome
                      ? "translate-y-0 scale-90 opacity-100 sm:scale-95"
                      : "translate-y-4 scale-100 opacity-100"
                    : "translate-y-10 scale-75 opacity-0 pointer-events-none"
                }`}
              >
                {/* Warm divine golden halo behind Baby Ganesha */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute -inset-6 rounded-full blur-2xl"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(255,248,200,0.85) 0%, rgba(245,158,11,0.42) 48%, transparent 74%)",
                    animation: !reducedMotion && showGanesha ? "ganesha-aura-pulse 3.4s ease-in-out infinite" : undefined,
                  }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/intro/golden-baby-ganesha.png"
                  alt="Adorable Golden Baby Lord Ganesha blessing visitors"
                  className={`relative select-none drop-shadow-[0_16px_30px_rgba(0,0,0,0.8)] transition-all duration-1000 ${
                    showWelcome ? "h-40 w-40 sm:h-48 sm:w-48" : "h-56 w-56 sm:h-68 sm:w-68"
                  }`}
                  style={{
                    animation:
                      !reducedMotion && showGanesha
                        ? "ganesha-divine-float 3.8s ease-in-out infinite"
                        : undefined,
                  }}
                />
              </div>

              {/* SCENE 5 – Traditional Tamil Welcome Typography & SERKAR SWISS PRINTERS Brand Reveal */}
              <div
                className={`relative mt-2 w-full max-w-xl rounded-2xl border border-amber-300/55 bg-gradient-to-b from-[#1a0d04]/85 via-[#241206]/88 to-[#120802]/92 px-4 py-4 shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-md transition-all duration-1000 sm:mt-3 sm:px-7 sm:py-5 ${
                  showWelcome
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-6 opacity-0"
                }`}
              >
                {/* Inner hairline gold border */}
                <div aria-hidden className="pointer-events-none absolute inset-1.5 rounded-xl border border-amber-400/30" />

                {/* Traditional Tamil Greeting: "வணக்கம்!" */}
                <p
                  lang="ta"
                  className="relative bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-2xl font-bold tracking-wide text-transparent drop-shadow-[0_2px_10px_rgba(251,191,36,0.45)] sm:text-3xl"
                  style={{
                    fontFamily: "var(--font-tamil)",
                    transition: "opacity 0.9s ease 0.15s, transform 0.9s ease 0.15s",
                    opacity: showWelcome ? 1 : 0,
                    transform: showWelcome ? "translateY(0)" : "translateY(10px)",
                  }}
                >
                  வணக்கம்!
                </p>

                {/* Traditional Tamil Welcome Line */}
                <p
                  lang="ta"
                  className="relative mt-1.5 text-sm font-semibold leading-relaxed text-amber-100 sm:text-base md:text-lg"
                  style={{
                    fontFamily: "var(--font-tamil)",
                    transition: "opacity 0.9s ease 0.55s, transform 0.9s ease 0.55s",
                    opacity: showWelcome ? 1 : 0,
                    transform: showWelcome ? "translateY(0)" : "translateY(10px)",
                  }}
                >
                  எங்கள் இல்லத்திற்கு உங்களை அன்புடன் வரவேற்கிறோம்!
                </p>

                {/* Ornamental Gold Divider */}
                <div
                  className="relative my-3 flex items-center justify-center gap-3"
                  style={{
                    transition: "opacity 0.8s ease 0.9s",
                    opacity: showWelcome ? 1 : 0,
                  }}
                >
                  <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-amber-400/80" />
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-amber-400/80" />
                </div>

                {/* Brand Name: SERKAR SWISS PRINTERS */}
                <h1
                  className="relative bg-clip-text font-serif text-xl font-extrabold tracking-[0.14em] text-transparent sm:text-3xl"
                  style={{
                    backgroundImage:
                      "linear-gradient(110deg, #b45309 0%, #fde68a 28%, #f59e0b 52%, #fef9c3 75%, #b45309 100%)",
                    backgroundSize: "220% 220%",
                    animation: showWelcome && !reducedMotion ? "intro-gold-shimmer 4s ease infinite" : undefined,
                    transition: "opacity 1s ease 1.15s, transform 1s ease 1.15s",
                    opacity: showWelcome ? 1 : 0,
                    transform: showWelcome ? "translateY(0) scale(1)" : "translateY(12px) scale(0.96)",
                  }}
                >
                  SERKAR SWISS PRINTERS
                </h1>

                {/* Tagline */}
                <p
                  className="relative mt-1 font-serif text-xs italic tracking-[0.14em] text-amber-200/90 sm:text-sm"
                  style={{
                    transition: "opacity 0.9s ease 1.5s, transform 0.9s ease 1.5s",
                    opacity: showWelcome ? 1 : 0,
                    transform: showWelcome ? "translateY(0)" : "translateY(8px)",
                  }}
                >
                  Where Every Print Tells a Story
                </p>
              </div>
            </div>

            {/* Golden seam light bursting between the massive antique doors as they begin to open */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-7 -translate-x-1/2 transition-all duration-700"
              style={{
                opacity: bellRinging ? 0.9 : doorsOpen ? 0 : 0.3,
                background:
                  "linear-gradient(180deg, transparent 0%, rgba(254,240,138,0.95) 50%, transparent 100%)",
                filter: "blur(7px)",
              }}
            />

            {/* SCENE 1 & 3 – LEFT Massive Antique Golden Temple Door Leaf (opens smoothly INWARD) */}
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden border-r border-amber-400/50 shadow-[inset_-14px_0_28px_rgba(0,0,0,0.65)]"
              style={{
                transformOrigin: "left center",
                transform: doorsOpen ? "rotateY(108deg)" : "rotateY(0deg)",
                transition: reducedMotion
                  ? "opacity 0.5s ease"
                  : "transform 2.6s cubic-bezier(0.22, 1, 0.36, 1)",
                opacity: reducedMotion && doorsOpen ? 0 : 1,
                backfaceVisibility: "hidden",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/intro/golden-temple-door.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
              {/* Metallic sheen & shadow depth */}
              <div
                className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-amber-300/20 transition-opacity duration-1000"
                style={{ opacity: doorsOpen ? 0.75 : 0.35 }}
              />
            </div>

            {/* SCENE 1 & 3 – RIGHT Massive Antique Golden Temple Door Leaf (mirrored, opens smoothly INWARD) */}
            <div
              aria-hidden
              className="absolute inset-y-0 right-0 z-20 w-1/2 overflow-hidden border-l border-amber-400/50 shadow-[inset_14px_0_28px_rgba(0,0,0,0.65)]"
              style={{
                transformOrigin: "right center",
                transform: doorsOpen ? "rotateY(-108deg)" : "rotateY(0deg)",
                transition: reducedMotion
                  ? "opacity 0.5s ease"
                  : "transform 2.6s cubic-bezier(0.22, 1, 0.36, 1)",
                opacity: reducedMotion && doorsOpen ? 0 : 1,
                backfaceVisibility: "hidden",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/intro/golden-temple-door.jpg"
                alt=""
                className="h-full w-full -scale-x-100 object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-l from-black/35 via-transparent to-amber-300/20 transition-opacity duration-1000"
                style={{ opacity: doorsOpen ? 0.75 : 0.35 }}
              />
            </div>
          </div>

          {/* Warm golden floor reflection beneath the temple doorway */}
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-5 left-1/2 h-10 w-[110%] -translate-x-1/2 rounded-full blur-xl transition-all duration-1000"
            style={{
              background: doorsOpen
                ? "radial-gradient(ellipse, rgba(254,240,138,0.65) 0%, rgba(217,119,6,0.3) 50%, transparent 75%)"
                : "radial-gradient(ellipse, rgba(0,0,0,0.9) 0%, transparent 75%)",
            }}
          />
        </div>

        {/* Subtle cinematic progress bar & status caption */}
        <div className="mt-6 flex w-full max-w-xs flex-col items-center gap-2">
          {!reducedMotion && (
            <div className="h-1 w-full overflow-hidden rounded-full bg-amber-100/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-600 via-yellow-300 to-amber-400"
                style={{
                  width:
                    phase === "doors"
                      ? "12%"
                      : phase === "bell"
                        ? "28%"
                        : phase === "opening"
                          ? "50%"
                          : phase === "ganesha"
                            ? "72%"
                            : "100%",
                  transition: `width ${TOTAL_DURATION_MS / 5}ms linear`,
                }}
              />
            </div>
          )}
          <p className="text-[11px] font-medium tracking-[0.22em] text-amber-200/80 uppercase">
            {phase === "doors" && "Grand Golden Temple Entrance"}
            {phase === "bell" && "Sacred Temple Bell"}
            {phase === "opening" && "Opening the Golden Doors"}
            {phase === "ganesha" && "Divine Blessings of Lord Ganesha"}
            {(phase === "welcome" || phase === "exiting") && "Serkar Swiss Printers"}
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FastForward, Sparkles, Volume2, VolumeX } from "lucide-react";
import { IntroAudioEngine } from "./WelcomeIntroAudio";

export const REPLAY_INTRO_EVENT = "sekar:replay-intro";

type Phase = "doors" | "bell" | "opening" | "ganesha" | "welcome" | "exiting";

const TOTAL_DURATION_MS = 16000;

// In-memory flag only: plays FIRST every single time a customer opens or refreshes the website,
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
};

export function WelcomeIntro() {
  // Start visible immediately on fresh page load so there is zero flash of homepage before the intro
  const [visible, setVisible] = useState(() => !playedOnThisLoad);
  const [phase, setPhase] = useState<Phase>("doors");
  // Sound ON by default right when the website opens (customer can mute anytime)
  const [muted, setMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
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
    playedOnThisLoad = true;
    setPhase("exiting");
    audioRef.current?.stop();
    setAudioBlocked(false);
    const id = window.setTimeout(() => {
      setVisible(false);
    }, 1200);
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

      // Start temple ambience & music immediately on open
      audioRef.current.setStateListener((running) => {
        if (running) setAudioBlocked(false);
      });
      const started = audioRef.current.start();
      setAudioBlocked(!started);

      if (isReduced) {
        setPhase("welcome");
        timersRef.current.push(window.setTimeout(finishIntro, 4200));
        return;
      }

      // Full-Screen 6-Scene Grand South Indian Golden Temple Cinematic Sequence (16 seconds):
      // Scene 1 (0.0s - 1.5s) : Full-Screen Grand Antique Golden Temple Doors
      // Scene 2 (1.5s - 3.8s) : Hanging Golden Temple Bell swings & rings (synced with deep temple bell sound)
      // Scene 3 (3.8s - 6.8s) : Golden Temple Doors slowly open INWARD revealing full-screen golden sanctum + light rays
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

  // Always play FIRST on every fresh website open/refresh + listen for homepage Replay Intro button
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

  // Body scroll lock, Escape key to skip, and instant audio unlock if browser suspended initial autoplay
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const unlockSound = () => {
      if (!muted && audioBlocked) {
        void audioRef.current?.resumeIfSuspended().then((ok) => {
          if (ok) {
            setAudioBlocked(false);
            const cur = phaseRef.current;
            if (cur === "doors" || cur === "bell") {
              audioRef.current?.playTempleBell();
            } else if (cur === "opening" || cur === "ganesha") {
              audioRef.current?.playDoorOpenMagic();
            } else if (cur === "welcome") {
              audioRef.current?.playRevealSwell();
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
      unlockSound();
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", unlockSound);
    window.addEventListener("touchstart", unlockSound, { passive: true });
    window.addEventListener("click", unlockSound);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", unlockSound);
      window.removeEventListener("touchstart", unlockSound);
      window.removeEventListener("click", unlockSound);
    };
  }, [visible, finishIntro, muted, audioBlocked]);

  // Floating golden temple dust & divine sparkle particles (full screen)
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
        const speed = 0.4 + Math.random() * 1.25;
        return {
          x: w / 2 + (Math.random() - 0.5) * 200,
          y: h / 2 + (Math.random() - 0.5) * 200,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.3,
          size: 1.6 + Math.random() * 3.4,
          alpha: 0.52 + Math.random() * 0.48,
          twinkle: 0.02 + Math.random() * 0.04,
          phase: Math.random() * Math.PI * 2,
          star: Math.random() > 0.55,
        };
      }
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -0.2 - Math.random() * 0.45,
        size: 1.2 + Math.random() * 2.5,
        alpha: 0.28 + Math.random() * 0.5,
        twinkle: 0.015 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
        star: Math.random() > 0.72,
      };
    };

    const particles: Particle[] = Array.from({ length: 48 }, () => spawn(false));
    let burstAdded = false;

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cur = phaseRef.current;
      if ((cur === "opening" || cur === "ganesha" || cur === "welcome") && !burstAdded) {
        burstAdded = true;
        for (let i = 0; i < 60; i++) particles.push(spawn(true));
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
          const s = p.size * 2.2;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.4);
          grad.addColorStop(0, "rgba(255, 249, 219, 1)");
          grad.addColorStop(0.45, "rgba(246, 211, 101, 0.78)");
          grad.addColorStop(1, "rgba(212, 175, 55, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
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
    if (muted || audioBlocked) {
      const ok = audioRef.current.start();
      setMuted(false);
      setAudioBlocked(!ok);
      if (phase === "bell" || phase === "doors") {
        audioRef.current.playTempleBell();
      } else if (phase === "opening" || phase === "ganesha") {
        audioRef.current.playDoorOpenMagic();
      } else if (phase === "welcome") {
        audioRef.current.playRevealSwell();
      }
    } else {
      audioRef.current.stop();
      setMuted(true);
      setAudioBlocked(false);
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
      className={`fixed inset-0 z-[100] h-screen w-screen overflow-hidden bg-[#070401] transition-opacity duration-1000 ease-out ${
        isExiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Scene 6: Warm Golden Light Bloom filling the entire screen during final cinematic transition */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-50 transition-opacity duration-1000 ease-in"
        style={{
          opacity: isExiting ? 0.98 : 0,
          background:
            "radial-gradient(circle at 50% 50%, #fffbeb 0%, #fde68a 42%, #d97706 100%)",
        }}
      />

      {/* Top Controls: Sound On/Off + Skip Intro */}
      <div className="fixed right-4 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleSound}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/65 bg-black/60 px-3.5 py-2 text-xs font-semibold text-amber-100 backdrop-blur-md transition hover:border-amber-200 hover:bg-amber-950/80"
          aria-label={muted ? "Turn temple sound on" : "Mute temple sound"}
        >
          {muted || audioBlocked ? (
            <VolumeX className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          )}
          <span>{muted ? "Sound Off" : audioBlocked ? "Tap for Sound" : "Sound On"}</span>
        </button>
        <button
          type="button"
          onClick={finishIntro}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-gradient-to-r from-[#78350f]/90 via-[#b45309]/90 to-[#92400e]/90 px-4 py-2 text-xs font-semibold text-amber-50 shadow-lg backdrop-blur-md transition hover:border-amber-200 hover:from-amber-400 hover:to-amber-500 hover:text-[#231002]"
        >
          <span>Skip Intro</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* FULL-SCREEN 3D Cinematic Stage (100vw x 100vh) */}
      <div
        className="relative h-full w-full overflow-hidden"
        style={{ perspective: "2200px", transformStyle: "preserve-3d" }}
      >
        {/* SCENE 3 – Full-Screen Traditional South Indian Golden Temple Sanctuary Interior */}
        <div
          aria-hidden
          className="absolute inset-0 transition-transform duration-[3200ms] ease-out"
          style={{
            transform: reducedMotion
              ? "scale(1)"
              : isExiting
                ? "scale(1.16)"
                : doorsOpen
                  ? "scale(1.07)"
                  : "scale(1)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/intro/golden-sanctuary-interior.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 45%, rgba(255,248,220,0.28) 0%, rgba(180,83,9,0.2) 48%, rgba(8,4,1,0.72) 100%)",
            }}
          />
        </div>

        {/* Volumetric Golden Light Rays emerging full-screen as the doors open */}
        {doorsOpen && !reducedMotion && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "conic-gradient(from 0deg at 50% 46%, transparent 0deg, rgba(254,240,138,0.24) 14deg, transparent 32deg, rgba(245,158,11,0.16) 54deg, transparent 76deg, rgba(254,240,138,0.26) 102deg, transparent 128deg, rgba(251,191,36,0.18) 156deg, transparent 184deg, rgba(254,240,138,0.24) 212deg, transparent 244deg, rgba(245,158,11,0.16) 276deg, transparent 312deg, rgba(254,240,138,0.24) 342deg, transparent 360deg)",
              animation: "intro-light-rays 9s ease-out forwards",
            }}
          />
        )}

        {/* SCENE 4 & 5 – Full-Screen Center: Adorable Golden Baby Ganesha + Tamil Welcome & Brand Reveal */}
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-4 pb-14 pt-10 text-center sm:px-8">
          {/* Adorable 3D Golden Baby Lord Ganesha */}
          <div
            className={`relative flex flex-col items-center transition-all duration-[1400ms] ease-out ${
              showGanesha
                ? showWelcome
                  ? "translate-y-0 scale-95 opacity-100"
                  : "translate-y-4 scale-105 opacity-100"
                : "pointer-events-none translate-y-10 scale-75 opacity-0"
            }`}
          >
            {/* Warm divine golden halo behind Baby Ganesha */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-8 rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,248,200,0.88) 0%, rgba(245,158,11,0.45) 48%, transparent 74%)",
                animation:
                  !reducedMotion && showGanesha ? "ganesha-aura-pulse 3.4s ease-in-out infinite" : undefined,
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/intro/golden-baby-ganesha.png"
              alt="Adorable Golden Baby Lord Ganesha blessing visitors"
              className={`relative select-none drop-shadow-[0_18px_36px_rgba(0,0,0,0.85)] transition-all duration-1000 ${
                showWelcome
                  ? "h-44 w-44 sm:h-56 sm:w-56 md:h-64 md:w-64"
                  : "h-64 w-64 sm:h-80 sm:w-80 md:h-96 md:w-96"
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
            className={`relative mt-3 w-full max-w-2xl rounded-2xl border border-amber-300/60 bg-gradient-to-b from-[#1a0d04]/82 via-[#241206]/86 to-[#120802]/90 px-5 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-1000 sm:mt-4 sm:px-9 sm:py-6 ${
              showWelcome
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-6 opacity-0"
            }`}
          >
            <div aria-hidden className="pointer-events-none absolute inset-1.5 rounded-xl border border-amber-400/30" />

            {/* Traditional Tamil Greeting */}
            <p
              lang="ta"
              className="relative bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-3xl font-bold tracking-wide text-transparent drop-shadow-[0_2px_12px_rgba(251,191,36,0.5)] sm:text-4xl"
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
              className="relative mt-2 text-base font-semibold leading-relaxed text-amber-100 sm:text-lg md:text-xl"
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
              className="relative my-3.5 flex items-center justify-center gap-3"
              style={{
                transition: "opacity 0.8s ease 0.9s",
                opacity: showWelcome ? 1 : 0,
              }}
            >
              <span className="h-[1px] w-20 bg-gradient-to-r from-transparent to-amber-400/85" />
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span className="h-[1px] w-20 bg-gradient-to-l from-transparent to-amber-400/85" />
            </div>

            {/* Brand Name: SERKAR SWISS PRINTERS */}
            <h1
              className="relative bg-clip-text font-serif text-2xl font-extrabold tracking-[0.16em] text-transparent sm:text-4xl"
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
              className="relative mt-1.5 font-serif text-xs italic tracking-[0.16em] text-amber-200/90 sm:text-base"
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

        {/* Golden seam light bursting down the full-screen center right before the doors open */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-8 -translate-x-1/2 transition-all duration-700"
          style={{
            opacity: bellRinging ? 0.95 : doorsOpen ? 0 : 0.3,
            background:
              "linear-gradient(180deg, transparent 0%, rgba(254,240,138,0.95) 50%, transparent 100%)",
            filter: "blur(8px)",
          }}
        />

        {/* SCENE 1 & 3 – FULL-SCREEN LEFT Antique Golden Temple Door Leaf (opens slowly INWARD) */}
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden border-r-2 border-amber-400/55 shadow-[inset_-20px_0_40px_rgba(0,0,0,0.7)]"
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
            className="h-full w-full object-cover object-right"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-amber-300/20 transition-opacity duration-1000"
            style={{ opacity: doorsOpen ? 0.75 : 0.3 }}
          />
        </div>

        {/* SCENE 1 & 3 – FULL-SCREEN RIGHT Antique Golden Temple Door Leaf (mirrored, opens slowly INWARD) */}
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 z-20 w-1/2 overflow-hidden border-l-2 border-amber-400/55 shadow-[inset_20px_0_40px_rgba(0,0,0,0.7)]"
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
            className="h-full w-full -scale-x-100 object-cover object-right"
          />
          <div
            className="absolute inset-0 bg-gradient-to-l from-black/35 via-transparent to-amber-300/20 transition-opacity duration-1000"
            style={{ opacity: doorsOpen ? 0.75 : 0.3 }}
          />
        </div>

        {/* SCENE 2 – Hanging 3D Golden South Indian Temple Bell at Top-Center of Full Screen */}
        <div
          className={`pointer-events-none absolute top-0 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center transition-all duration-1000 ${
            showGanesha ? "-translate-y-20 scale-90 opacity-0" : "translate-y-0 scale-100 opacity-100"
          }`}
        >
          {bellRinging && !reducedMotion && (
            <>
              <span
                aria-hidden
                className="absolute top-[68%] h-16 w-16 rounded-full border-2 border-amber-200/95"
                style={{ animation: "bell-echo-ring 1.5s ease-out infinite" }}
              />
              <span
                aria-hidden
                className="absolute top-[68%] h-16 w-16 rounded-full border-2 border-amber-300/80"
                style={{ animation: "bell-echo-ring 1.5s ease-out 0.45s infinite" }}
              />
              <span
                aria-hidden
                className="absolute top-[68%] h-16 w-16 rounded-full border border-yellow-100/65"
                style={{ animation: "bell-echo-ring 1.5s ease-out 0.9s infinite" }}
              />
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/intro/golden-temple-bell.png"
            alt="Traditional South Indian Golden Temple Bell"
            className="h-44 w-auto origin-top select-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.92)] sm:h-56"
            style={{
              animation: reducedMotion
                ? undefined
                : bellRinging
                  ? "temple-bell-ring 1.8s ease-in-out infinite"
                  : "temple-bell-breeze 4.2s ease-in-out infinite",
            }}
          />
        </div>

        {/* Floating golden temple particles canvas (full screen) */}
        <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-40 h-full w-full" />

        {/* Bottom HUD: Autoplay unlock pill (only if browser blocked first-tab audio) + Progress Bar */}
        <div className="fixed inset-x-0 bottom-5 z-50 flex flex-col items-center gap-2 px-4">
          {audioBlocked && !muted && (
            <button
              type="button"
              onClick={toggleSound}
              className="mb-1 inline-flex animate-pulse items-center gap-2 rounded-full border border-amber-300 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-4 py-1.5 text-xs font-extrabold text-[#2b1202] shadow-[0_0_24px_rgba(251,191,36,0.75)] transition hover:scale-105"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Tap Anywhere for Temple Bell &amp; Music</span>
            </button>
          )}
          {!reducedMotion && (
            <div className="h-1 w-full max-w-xs overflow-hidden rounded-full bg-amber-100/20 backdrop-blur-sm">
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
        </div>
      </div>
    </div>
  );
}

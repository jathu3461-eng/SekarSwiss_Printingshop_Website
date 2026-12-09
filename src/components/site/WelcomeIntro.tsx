"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FastForward, Play, Volume2, VolumeX } from "lucide-react";

export const REPLAY_INTRO_EVENT = "sekar:replay-intro";

// In-memory flag only: plays FIRST every time a customer opens or refreshes the website,
// while avoiding re-triggering during internal client-side navigation back to Home.
let playedOnThisLoad = false;

export function WelcomeIntro() {
  // Start visible immediately on fresh page load so there is zero flash of homepage before the video
  const [visible, setVisible] = useState(() => !playedOnThisLoad);
  const [exiting, setExiting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  // Shown ONLY when mobile/browser OS policy blocks unmuted autoplay, so the video opens from 0:00 with FULL SOUND
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const finishIntro = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    playedOnThisLoad = true;
    setExiting(true);
    setNeedsTapToPlay(false);
    const v = videoRef.current;
    if (v) {
      try {
        v.pause();
      } catch {
        // ignore
      }
    }
    exitTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      setExiting(false);
    }, 650);
  }, []);

  /** Synchronously starts the video from 0:00 with FULL SOUND ON inside a user tap/click gesture. */
  const startWithSoundFromTap = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.defaultMuted = false;
    v.muted = false;
    v.volume = 1;
    setIsMuted(false);
    setNeedsTapToPlay(false);
    const p = v.play();
    if (p) {
      p.catch(() => {
        setNeedsTapToPlay(true);
      });
    }
  }, []);

  const attemptAutoplayWithSound = useCallback(async () => {
    const v = videoRef.current;
    if (!v) return;

    v.currentTime = 0;
    v.defaultMuted = false;
    v.muted = false;
    v.volume = 1;
    setIsMuted(false);
    setNeedsTapToPlay(false);

    try {
      await v.play();
      if (v.muted) {
        v.pause();
        v.currentTime = 0;
        setNeedsTapToPlay(true);
      }
    } catch {
      // Browser OS policy (iOS Safari / Android Chrome) requires a single tap for unmuted video:
      // Show the grand SEKAR SWISS Tap-to-Enter cover so the video opens at 0:00 with 100% FULL SOUND ON.
      try {
        v.pause();
        v.currentTime = 0;
      } catch {
        // ignore
      }
      setNeedsTapToPlay(true);
    }
  }, []);

  // Try unmuted autoplay on fresh page load
  useEffect(() => {
    if (!playedOnThisLoad) {
      playedOnThisLoad = true;
      setVisible(true);
      setExiting(false);
      const id = window.setTimeout(() => {
        void attemptAutoplayWithSound();
      }, 40);
      return () => window.clearTimeout(id);
    }
  }, [attemptAutoplayWithSound]);

  // Listen for homepage Replay Intro button (user gesture -> always plays immediately with full sound)
  useEffect(() => {
    const onReplay = () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      setExiting(false);
      setVisible(true);
      window.setTimeout(() => {
        void attemptAutoplayWithSound();
      }, 40);
    };

    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => {
      window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [attemptAutoplayWithSound]);

  // Body scroll lock & Escape key to skip
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        finishIntro();
        return;
      }
      if (needsTapToPlay && (e.key === "Enter" || e.key === " ")) {
        startWithSoundFromTap();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, finishIntro, needsTapToPlay, startWithSoundFromTap]);

  function handleToggleSound(e: React.MouseEvent) {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;

    if (v.muted) {
      v.defaultMuted = false;
      v.muted = false;
      v.volume = 1;
      setIsMuted(false);
      if (v.paused) void v.play().catch(() => {});
    } else {
      v.muted = true;
      setIsMuted(true);
    }
  }

  function handleSkip(e: React.MouseEvent) {
    e.stopPropagation();
    finishIntro();
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Serkar Swiss Printers"
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black transition-opacity duration-700 ease-out ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Landscape 16:9 Locked Stage on BOTH Mobile & Desktop (zero cropping, logo aligned to exact video corner) */}
      <div className="relative aspect-video max-h-full w-full max-w-[177.78vh] overflow-hidden border-y border-amber-400/35 bg-black shadow-[0_0_60px_rgba(217,119,6,0.22)] sm:border-y-0">
        <video
          ref={videoRef}
          src="/videos/welcome-intro.mp4"
          muted={isMuted}
          playsInline
          disablePictureInPicture
          controlsList="nodownload noplaybackrate"
          preload="auto"
          onVolumeChange={(e) => {
            setIsMuted(e.currentTarget.muted);
          }}
          onEnded={finishIntro}
          className="h-full w-full object-cover"
        />

        {/* Top-Left SEKAR SWISS Brand Pill: proportional on mobile & desktop landscape */}
        {!needsTapToPlay && (
          <div className="pointer-events-none absolute left-[1.2%] top-[2%] z-30 flex h-[10.5%] min-h-[22px] max-h-[70px] w-[19%] min-w-[78px] max-w-[235px] items-center gap-1 overflow-hidden rounded-full border border-amber-400/90 bg-white pl-0.5 pr-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.8)] sm:h-[9%] sm:min-h-[40px] sm:w-[17.5%] sm:min-w-[145px] sm:gap-2 sm:border-2 sm:pl-1.5 sm:pr-3.5">
            <div className="aspect-square h-[84%] shrink-0 overflow-hidden rounded-full bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/intro/sekar-round-logo.png"
                alt="Sekar Swiss Printers Emblem"
                className="h-full w-full object-cover"
              />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/intro/sekar-wordmark.jpg"
              alt="Sekar Swiss"
              className="h-[78%] w-auto min-w-0 flex-1 object-contain object-left"
            />
          </div>
        )}
      </div>

      {/* Grand Mobile-First Luxury Temple Tap-to-Enter Screen (appears ONLY if browser blocks unmuted autoplay) */}
      {needsTapToPlay && (
        <div
          onClick={startWithSoundFromTap}
          className="absolute inset-0 z-40 flex cursor-pointer flex-col items-center justify-between overflow-hidden px-5 py-12 text-center sm:py-14"
        >
          {/* Rich Golden Temple Sanctum Full-Screen Backdrop */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/intro/golden-sanctuary-interior.jpg"
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-45"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(24,4,2,0.88) 0%, rgba(45,8,2,0.62) 45%, rgba(16,3,1,0.92) 100%)",
            }}
          />
          {/* Subtle Luxury Gold Inner Frame */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-3 rounded-3xl border border-amber-400/35 sm:inset-5"
          />

          {/* Top: Official SEKAR SWISS Brand Crest */}
          <div className="relative z-10 mt-8 flex items-center gap-2.5 rounded-full border-2 border-amber-400/90 bg-white px-4 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.65)] sm:mt-4 sm:gap-3 sm:px-5 sm:py-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/intro/sekar-round-logo.png"
              alt="Sekar Swiss Emblem"
              className="h-9 w-9 rounded-full object-cover sm:h-12 sm:w-12"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/intro/sekar-wordmark.jpg"
              alt="Sekar Swiss"
              className="h-7 w-auto object-contain sm:h-10"
            />
          </div>

          {/* Center: Adorable Golden Baby Ganesha + Luminous Tamil Welcome */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-4 rounded-full blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(254,240,138,0.65) 0%, rgba(217,119,6,0.28) 52%, transparent 74%)",
                }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/intro/golden-baby-ganesha.png"
                alt="Lord Ganesha blessing visitors"
                className="relative h-36 w-36 select-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.85)] sm:h-52 sm:w-52"
              />
            </div>

            <p
              lang="ta"
              className="mt-2.5 bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-2xl font-bold text-transparent drop-shadow-[0_2px_10px_rgba(251,191,36,0.45)] sm:text-4xl"
              style={{ fontFamily: "var(--font-tamil)" }}
            >
              வணக்கம்!
            </p>
            <p
              lang="ta"
              className="mt-1 max-w-[270px] text-xs font-semibold leading-relaxed text-amber-100/95 sm:max-w-md sm:text-base"
              style={{ fontFamily: "var(--font-tamil)" }}
            >
              எங்கள் இல்லத்திற்கு உங்களை அன்புடன் வரவேற்கிறோம்!
            </p>
            <p className="mt-1.5 font-serif text-[11px] font-semibold tracking-[0.2em] text-amber-300/90 uppercase sm:text-xs">
              SEKAR SWISS PRINTERS
            </p>
          </div>

          {/* Bottom Thumb-Zone: Big Luxury Golden Enter Button */}
          <div className="relative z-10 flex w-full max-w-[260px] flex-col items-center gap-2 pb-2 sm:max-w-xs">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                startWithSoundFromTap();
              }}
              className="inline-flex w-full animate-pulse items-center justify-center gap-2 rounded-full border-2 border-amber-200 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 px-6 py-3.5 text-sm font-extrabold text-[#2b0c02] shadow-[0_0_32px_rgba(251,191,36,0.75)] transition active:scale-95 sm:px-8 sm:py-4 sm:text-base"
            >
              <Play className="h-4 w-4 fill-current sm:h-5 sm:w-5" />
              <span>Tap to Enter</span>
            </button>

            <p className="text-[11px] font-medium tracking-wide text-amber-200/80 sm:text-xs">
              Plays welcome video with full sound
            </p>
          </div>
        </div>
      )}

      {/* Top-Right Controls: Always pinned & guaranteed visible on BOTH mobile & desktop */}
      <div
        className="absolute right-3 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        {!needsTapToPlay && (
          <button
            type="button"
            onClick={handleToggleSound}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/75 bg-black/80 px-3 py-2 text-xs font-semibold text-amber-100 shadow-lg backdrop-blur-md transition active:scale-95 sm:px-3.5"
            aria-label={isMuted ? "Turn sound on" : "Mute sound"}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4 text-amber-300" />
            ) : (
              <Volume2 className="h-4 w-4 text-amber-300" />
            )}
            <span>{isMuted ? "Sound Off" : "Sound On"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-gradient-to-r from-[#8a0000] via-[#c80000] to-[#8a0000] px-3.5 py-2 text-xs font-semibold text-white shadow-lg transition active:scale-95 sm:px-4"
        >
          <span>Skip Intro</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FastForward, Volume2, VolumeX } from "lucide-react";

export const REPLAY_INTRO_EVENT = "sekar:replay-intro";

// In-memory flag only: plays FIRST every time a customer opens or refreshes the website,
// while avoiding re-triggering during internal client-side navigation back to Home.
let playedOnThisLoad = false;

export function WelcomeIntro() {
  // Start visible immediately on fresh page load so there is zero flash of homepage before the video
  const [visible, setVisible] = useState(() => !playedOnThisLoad);
  const [exiting, setExiting] = useState(false);
  const [userMuted, setUserMuted] = useState(false);
  const [soundBlocked, setSoundBlocked] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const finishIntro = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    playedOnThisLoad = true;
    setExiting(true);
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

  const unmuteAndPlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.defaultMuted = false;
    v.muted = false;
    v.volume = 1;
    setUserMuted(false);
    setSoundBlocked(false);
    const p = v.play();
    if (p) {
      p.catch(() => {
        // If browser still requires another tap, keep prompt visible
        if (v.muted) setSoundBlocked(true);
      });
    }
  }, []);

  const playVideo = useCallback(async (fromUserGesture = false) => {
    const v = videoRef.current;
    if (!v) return;

    v.currentTime = 0;
    v.defaultMuted = false;
    v.muted = false;
    v.volume = 1;
    setUserMuted(false);
    setSoundBlocked(false);

    try {
      await v.play();
      // Some mobile browsers silently mute even when play() resolves
      if (v.muted) {
        setSoundBlocked(true);
      }
    } catch {
      if (fromUserGesture) {
        v.muted = true;
        setUserMuted(true);
        try {
          await v.play();
        } catch {
          // ignore
        }
        return;
      }
      // Mobile / desktop autoplay policy blocked unmuted autoplay on fresh tab:
      // start muted immediately so video plays smoothly, and show Tap for Sound.
      v.muted = true;
      setSoundBlocked(true);
      try {
        await v.play();
      } catch {
        // ignore
      }
    }
  }, []);

  // Play automatically on fresh page load
  useEffect(() => {
    if (!playedOnThisLoad) {
      playedOnThisLoad = true;
      setVisible(true);
      setExiting(false);
      const id = window.setTimeout(() => {
        void playVideo(false);
      }, 30);
      return () => window.clearTimeout(id);
    }
  }, [playVideo]);

  // Listen for homepage Replay Intro button
  useEffect(() => {
    const onReplay = () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      setExiting(false);
      setVisible(true);
      window.setTimeout(() => {
        void playVideo(true);
      }, 40);
    };

    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => {
      window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [playVideo]);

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
      if (soundBlocked && !userMuted) {
        unmuteAndPlay();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, finishIntro, soundBlocked, userMuted, unmuteAndPlay]);

  // Tapping anywhere on the video stage unlocks sound cleanly on iOS & Android
  function handleStageTap() {
    if (soundBlocked && !userMuted) {
      unmuteAndPlay();
    }
  }

  // Top-right button toggles directly against the real DOM video.muted state (no double-fire bug on mobile)
  function toggleSound(e: React.MouseEvent) {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;

    if (v.muted || userMuted || soundBlocked) {
      unmuteAndPlay();
    } else {
      v.muted = true;
      setUserMuted(true);
      setSoundBlocked(false);
    }
  }

  function handleSkip(e: React.MouseEvent) {
    e.stopPropagation();
    finishIntro();
  }

  if (!visible) return null;

  const isMutedUI = userMuted || soundBlocked;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Serkar Swiss Printers"
      onClick={handleStageTap}
      className={`fixed inset-0 z-[100] flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden transition-opacity duration-700 ease-out ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{
        background: "radial-gradient(ellipse at 50% 50%, #1f0e04 0%, #0a0402 62%, #000000 100%)",
      }}
    >
      {/* Full-Screen 16:9 Locked Stage: fills 100% on desktop/landscape & scales cleanly with zero crop on mobile portrait */}
      <div className="relative aspect-video max-h-[100dvh] w-full max-w-[177.78dvh] overflow-hidden border-y border-amber-400/35 bg-black shadow-[0_0_60px_rgba(217,119,6,0.22)] sm:border-y-0">
        <video
          ref={videoRef}
          src="/videos/welcome-intro.mp4"
          playsInline
          disablePictureInPicture
          controlsList="nodownload noplaybackrate"
          preload="auto"
          onEnded={finishIntro}
          className="h-full w-full object-cover"
        />

        {/* Top-Left SEKAR SWISS Brand Pill: scales proportionally on mobile & desktop to cover corner cleanly */}
        <div className="pointer-events-none absolute left-[1.2%] top-[2%] z-20 flex h-[10.5%] min-h-[22px] max-h-[70px] w-[19%] min-w-[78px] max-w-[235px] items-center gap-1 overflow-hidden rounded-full border border-amber-400/90 bg-white pl-0.5 pr-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.8)] sm:h-[9%] sm:min-h-[38px] sm:w-[17.5%] sm:min-w-[140px] sm:gap-2 sm:border-2 sm:pl-1.5 sm:pr-3.5">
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
      </div>

      {/* Subtle brand footer visible only on portrait mobile screens beneath the 16:9 cinema frame */}
      <div className="pointer-events-none mt-5 flex flex-col items-center gap-1 px-4 text-center sm:hidden">
        <p className="font-serif text-xs font-bold tracking-[0.22em] text-amber-200/90 uppercase">
          SEKAR SWISS PRINTERS
        </p>
        <p className="text-[10px] tracking-[0.16em] text-amber-300/65 uppercase">
          Where Every Print Tells a Story
        </p>
      </div>

      {/* Top-Right Controls: Safe-area aware on iPhone/Android + desktop */}
      <div className="fixed right-3 top-3 z-50 flex items-center gap-2 pt-[env(safe-area-inset-top)] sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleSound}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-black/70 px-3 py-1.5 text-[11px] font-semibold text-amber-100 backdrop-blur-md transition hover:border-amber-200 hover:bg-black/85 sm:px-3.5 sm:py-2 sm:text-xs"
          aria-label={isMutedUI ? "Unmute intro video" : "Mute intro video"}
        >
          {isMutedUI ? (
            <VolumeX className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          )}
          <span>{userMuted ? "Sound Off" : soundBlocked ? "Tap for Sound" : "Sound On"}</span>
        </button>

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-gradient-to-r from-[#8a0000]/90 via-[#c80000]/90 to-[#8a0000]/90 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-amber-200 hover:from-amber-400 hover:to-amber-500 hover:text-[#2b0505] sm:px-4 sm:py-2 sm:text-xs"
        >
          <span>Skip Intro</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Bottom Autoplay Sound Prompt (tapping directly calls unmuteAndPlay with zero race condition) */}
      {soundBlocked && !userMuted && (
        <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              unmuteAndPlay();
            }}
            className="inline-flex animate-pulse items-center gap-2 rounded-full border border-amber-300 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-5 py-2.5 text-xs font-extrabold text-[#2b1202] shadow-[0_0_24px_rgba(251,191,36,0.75)] transition active:scale-95"
          >
            <Volume2 className="h-4 w-4" />
            <span>Tap for Sound</span>
          </button>
        </div>
      )}
    </div>
  );
}

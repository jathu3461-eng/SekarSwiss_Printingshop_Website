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
  const [muted, setMuted] = useState(false);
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

  const playVideo = useCallback(async (fromUserGesture = false) => {
    const v = videoRef.current;
    if (!v) return;

    v.currentTime = 0;
    v.muted = false;
    setMuted(false);
    setSoundBlocked(false);

    try {
      await v.play();
    } catch {
      if (fromUserGesture) {
        // Fallback if browser still blocks unmuted play
        v.muted = true;
        setMuted(true);
        try {
          await v.play();
        } catch {
          // ignore
        }
        return;
      }
      // Browser autoplay policy blocked unmuted autoplay on fresh tab:
      // start muted immediately so video never freezes, and unmute on first tap/click.
      v.muted = true;
      setSoundBlocked(true);
      try {
        await v.play();
      } catch {
        // ignore
      }
    }
  }, []);

  // Play automatically on fresh page load & listen for homepage Replay Intro button
  useEffect(() => {
    if (!playedOnThisLoad) {
      playedOnThisLoad = true;
      setVisible(true);
      setExiting(false);
      // Let React commit the <video> element before calling play()
      const id = window.setTimeout(() => {
        void playVideo(false);
      }, 30);
      return () => window.clearTimeout(id);
    }
  }, [playVideo]);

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

  // Body scroll lock, Escape to skip, and auto-unmute on first tap/click/key if browser muted autoplay
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const unlockSound = () => {
      const v = videoRef.current;
      if (v && soundBlocked && !muted) {
        v.muted = false;
        setSoundBlocked(false);
        if (v.paused) {
          void v.play().catch(() => {});
        }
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
  }, [visible, finishIntro, soundBlocked, muted]);

  function toggleSound(e: React.MouseEvent) {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;

    if (muted || soundBlocked) {
      v.muted = false;
      setMuted(false);
      setSoundBlocked(false);
      if (v.paused) {
        void v.play().catch(() => {});
      }
    } else {
      v.muted = true;
      setMuted(true);
      setSoundBlocked(false);
    }
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Serkar Swiss Printers"
      className={`fixed inset-0 z-[100] flex h-screen w-screen items-center justify-center overflow-hidden bg-black transition-opacity duration-700 ease-out ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Full-Screen 16:9 Locked Stage so Brand Logo Badges align with exact video corners on every screen */}
      <div className="relative aspect-video max-h-screen w-full max-w-[177.78vh] overflow-hidden bg-black">
        <video
          ref={videoRef}
          src="/videos/welcome-intro.mp4"
          playsInline
          preload="auto"
          onEnded={finishIntro}
          className="h-full w-full object-cover"
        />

        {/* Top-Left SEKAR SWISS Brand Badge */}
        <div className="pointer-events-none absolute left-[1.2%] top-[1.8%] z-20 flex w-[18%] min-w-[110px] max-w-[210px] items-center justify-center rounded-xl border-2 border-amber-400/90 bg-white px-2 py-1 shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/intro/sekar-badge-logo.jpg"
            alt="Sekar Swiss Printers"
            className="h-auto w-full object-contain"
          />
        </div>

        {/* Bottom-Right SEKAR SWISS Brand Badge */}
        <div className="pointer-events-none absolute bottom-[2%] right-[1.2%] z-20 flex w-[25%] min-w-[150px] max-w-[280px] items-center justify-center rounded-xl border-2 border-amber-400/90 bg-white px-2.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/intro/sekar-badge-logo.jpg"
            alt="Sekar Swiss Printers"
            className="h-auto w-full object-contain"
          />
        </div>
      </div>

      {/* Top-Right Controls: Sound On/Off + Skip Intro */}
      <div className="fixed right-4 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleSound}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-black/65 px-3.5 py-2 text-xs font-semibold text-amber-100 backdrop-blur-md transition hover:border-amber-200 hover:bg-black/85"
          aria-label={muted ? "Unmute intro video" : "Mute intro video"}
        >
          {muted || soundBlocked ? (
            <VolumeX className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          )}
          <span>{muted ? "Sound Off" : soundBlocked ? "Tap for Sound" : "Sound On"}</span>
        </button>

        <button
          type="button"
          onClick={finishIntro}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-gradient-to-r from-[#8a0000]/90 via-[#c80000]/90 to-[#8a0000]/90 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-amber-200 hover:from-amber-400 hover:to-amber-500 hover:text-[#2b0505]"
        >
          <span>Skip Intro</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Bottom Autoplay Sound Prompt (only shown if browser blocked unmuted autoplay on fresh tab) */}
      {soundBlocked && !muted && (
        <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex animate-pulse items-center gap-2 rounded-full border border-amber-300 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-5 py-2 text-xs font-extrabold text-[#2b1202] shadow-[0_0_24px_rgba(251,191,36,0.75)] transition hover:scale-105"
          >
            <Volume2 className="h-4 w-4" />
            <span>Tap Anywhere for Sound</span>
          </button>
        </div>
      )}
    </div>
  );
}

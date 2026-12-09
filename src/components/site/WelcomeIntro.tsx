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
  // Track actual video muted state so UI is always 100% accurate on mobile & desktop
  const [isMuted, setIsMuted] = useState(true);
  const [userChoseMute, setUserChoseMute] = useState(false);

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

  /** Synchronous unmute + play directly inside a user tap/click handler (required by iOS Safari & Android Chrome). */
  const unmuteSynchronously = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.defaultMuted = false;
    v.muted = false;
    v.volume = 1;
    setUserChoseMute(false);
    setIsMuted(false);
    const p = v.play();
    if (p) {
      p.catch(() => {
        // If browser still blocks unmuted play, revert UI truthfully
        if (v.muted) setIsMuted(true);
      });
    }
  }, []);

  const startPlayback = useCallback(async (fromUserGesture = false) => {
    const v = videoRef.current;
    if (!v) return;

    v.currentTime = 0;
    v.volume = 1;
    setUserChoseMute(false);

    // Attempt unmuted playback first
    v.defaultMuted = false;
    v.muted = false;
    try {
      await v.play();
      setIsMuted(v.muted);
      return;
    } catch {
      // Mobile browsers (iOS Safari / Android Chrome) block unmuted autoplay without a user gesture.
      // Fall back to muted autoplay immediately so the video plays smoothly right away.
      if (!fromUserGesture) {
        v.muted = true;
        setIsMuted(true);
        try {
          await v.play();
        } catch {
          // ignore
        }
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
        void startPlayback(false);
      }, 40);
      return () => window.clearTimeout(id);
    }
  }, [startPlayback]);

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
        void startPlayback(true);
      }, 40);
    };

    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => {
      window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [startPlayback]);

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
      if (isMuted && !userChoseMute) {
        unmuteSynchronously();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, finishIntro, isMuted, userChoseMute, unmuteSynchronously]);

  // Tapping anywhere on the video unmutes immediately on mobile & desktop
  function handleStageClick() {
    const v = videoRef.current;
    if (!v) return;
    if (v.muted && !userChoseMute) {
      unmuteSynchronously();
    } else if (v.paused) {
      void v.play().catch(() => {});
    }
  }

  function handleToggleSound(e: React.MouseEvent) {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;

    if (v.muted) {
      unmuteSynchronously();
    } else {
      v.muted = true;
      setUserChoseMute(true);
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
      onClick={handleStageClick}
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black transition-opacity duration-700 ease-out ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Video Stage:
          - Mobile portrait (< sm): Full-screen portrait fill (h-full w-full object-cover object-center)
          - Desktop / Landscape (sm+): Exact 16:9 locked stage so top-left logo aligns cleanly over corner */}
      <div className="relative h-full w-full overflow-hidden bg-black sm:aspect-video sm:h-auto sm:max-h-full sm:w-full sm:max-w-[177.78vh]">
        <video
          ref={videoRef}
          src="/videos/welcome-intro.mp4"
          autoPlay
          muted
          playsInline
          disablePictureInPicture
          controlsList="nodownload noplaybackrate"
          preload="auto"
          onVolumeChange={(e) => {
            setIsMuted(e.currentTarget.muted);
          }}
          onEnded={finishIntro}
          className="h-full w-full object-cover object-center"
        />

        {/* Top-Left SEKAR SWISS Brand Pill (visible throughout full video on mobile & desktop) */}
        <div className="pointer-events-none absolute left-3 top-4 z-30 flex h-10 w-[142px] items-center gap-1.5 overflow-hidden rounded-full border-2 border-amber-400/90 bg-white pl-1 pr-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.85)] sm:left-[1.2%] sm:top-[2%] sm:h-[9%] sm:min-h-[42px] sm:max-h-[70px] sm:w-[17.5%] sm:min-w-[155px] sm:max-w-[235px] sm:gap-2 sm:pl-1.5 sm:pr-3.5">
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

      {/* Top-Right Controls: Always pinned & guaranteed visible on BOTH mobile & desktop */}
      <div
        className="absolute right-3 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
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

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-gradient-to-r from-[#8a0000] via-[#c80000] to-[#8a0000] px-3.5 py-2 text-xs font-semibold text-white shadow-lg transition active:scale-95 sm:px-4"
        >
          <span>Skip Intro</span>
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Bottom Prominent Tap-for-Sound Pill (shown on mobile/desktop whenever browser muted initial autoplay) */}
      {isMuted && !userChoseMute && (
        <div
          className="absolute inset-x-0 bottom-7 z-50 flex justify-center px-4"
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              unmuteSynchronously();
            }}
            className="inline-flex animate-pulse items-center gap-2 rounded-full border-2 border-amber-200 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-6 py-3 text-sm font-extrabold text-[#2b1202] shadow-[0_0_28px_rgba(251,191,36,0.85)] transition active:scale-95"
          >
            <Volume2 className="h-4 w-4" />
            <span>Tap for Sound</span>
          </button>
        </div>
      )}
    </div>
  );
}

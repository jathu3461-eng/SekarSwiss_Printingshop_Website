"use client";

import { Sparkles } from "lucide-react";
import { REPLAY_INTRO_EVENT } from "./WelcomeIntro";

export function ReplayIntroButton() {
  function replay() {
    window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT));
  }

  return (
    <button
      type="button"
      onClick={replay}
      className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-gradient-to-r from-[#fff8e7] to-amber-50 px-4 py-2 text-xs font-bold text-[#7c2d12] shadow-sm transition hover:border-amber-400 hover:brightness-95 active:scale-[0.98]"
      aria-label="Replay Welcome Intro Animation"
    >
      <Sparkles className="h-3.5 w-3.5 text-amber-600" />
      Replay Welcome Intro
    </button>
  );
}

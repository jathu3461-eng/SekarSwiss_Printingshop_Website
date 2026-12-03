"use client";

import { createContext, useContext } from "react";
import type { SiteSettings } from "@/lib/settings";

const Ctx = createContext<SiteSettings | null>(null);

export function SettingsProvider({ value, children }: { value: SiteSettings; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSettings must be used inside SettingsProvider");
  return s;
}

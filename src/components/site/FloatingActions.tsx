"use client";

import { useEffect, useState } from "react";
import { ArrowUp, CheckCircle2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { useSettings } from "./SettingsProvider";
import { whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/ui/icons";

export function FloatingActions() {
  const { toast } = useCart();
  const s = useSettings();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const waHref = whatsappLink(s.whatsapp, `Hello ${s.siteName}, I have an enquiry about printing.`);

  return (
    <>
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-gray-900 px-5 py-3 text-sm font-medium text-white shadow-2xl animate-fade-up">
          <CheckCircle2 className="h-4 w-4 text-green-400" /> {toast}
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 no-print">
        {showTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg transition hover:bg-brand-700"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        )}
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-105 hover:bg-[#1ebe5b]"
        >
          <WhatsAppIcon className="h-5 w-5" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>
    </>
  );
}

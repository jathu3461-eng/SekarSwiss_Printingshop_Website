import { cache } from "react";
import { prisma } from "./db";

export const DEFAULT_SETTINGS = {
  siteName: "SEKAR SWISS",
  tagline: "Your Ideas… Our Print Perfection!",
  telephone: "032 951 25 08",
  phone: "079 524 95 85",
  whatsapp: "+41795249585",
  email: "sekarswiss@gmail.com",
  orderEmail: "jathuthana76@gmail.com",
  smtpUser: "jathuthana76@gmail.com",
  smtpPass: "",
  brevoApiKey: "",
  address: "Route de Bâle 87, 2800 Delémont, Switzerland",
  website: "www.sekarswiss.ch",
  currency: "CHF",
  bankHolder: "Sekar Offset Printers (P) Ltd",
  bankName: "Banque Cantonale du Jura",
  bankBranch: "2350 Saignelegier, Switzerland",
  bankAccount: "16 550.339.4.85",
  bankSwift: "BCJUCH 22",
  bankIban: "CH67 0078 9016 5503 39 485",
  facebook: "https://www.facebook.com/share/1AXyHFYqr6/",
  instagram: "https://www.instagram.com/sekarswiss",
  youtube: "",
  tiktok: "https://www.tiktok.com/@sekar.tamil.print?_r=1&_t=ZS-9C74WACSK0N",
  mapEmbed: "https://www.google.com/maps?q=Route+de+B%C3%A2le+87,+2800+Del%C3%A9mont,+Switzerland&output=embed",
  openingHours: "Mon – Sat: 9:00 AM – 7:00 PM",
  deliveryNote: "Fast Delivery",
  aboutTitle: "Trusted printing partner for every celebration",
  aboutText:
    "SEKAR SWISS (Sekar Offset Printers (P) Ltd – சேகர் தமிழ் பதிப்பகம்) creates premium invitation cards, flyers, gift bags and custom printing for weddings, puberty ceremonies, birthdays, temple events and businesses.\n\nEvery card is designed with care, printed on quality paper and finished by experienced craftspeople, so your special day starts with a beautiful first impression.",
  orderNote: "Prices shown are estimates. Our team will contact you to confirm the final design and quotation.",
};

export type SiteSettings = typeof DEFAULT_SETTINGS;
export type SettingKey = keyof SiteSettings;

const NON_EMPTY_FALLBACK_KEYS = new Set<string>(["telephone", "facebook", "instagram", "tiktok", "website", "mapEmbed"]);

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const rows = await prisma.setting.findMany();
  const s: SiteSettings = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if (r.key in s) {
      if (NON_EMPTY_FALLBACK_KEYS.has(r.key) && !r.value.trim()) continue;
      (s as Record<string, string>)[r.key] = r.value;
    }
  }
  return s;
});

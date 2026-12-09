import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: {
    default: "SEKAR SWISS – Invitation Cards, Flyers, Gift Bags & Printing",
    template: "%s | SEKAR SWISS",
  },
  description:
    "SEKAR SWISS (Sekar Offset Printers) – premium wedding invitation cards, puberty & ceremony invitations, flyers, gift bags and custom printing. Order online or via WhatsApp.",
  keywords: ["wedding invitation cards", "Tamil invitation", "flyers", "gift bags", "printing", "Sekar Swiss"],
  openGraph: {
    type: "website",
    siteName: "SEKAR SWISS",
    images: ["/images/brand/logo-full.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#E00000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Noto+Serif+Tamil:wght@500;600;700;800&family=Playfair+Display:wght@600;700;800&family=Poppins:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

import { getSettings } from "@/lib/settings";

export const metadata = { title: "Privacy Policy" };
export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <div className="container-x max-w-3xl py-12 space-y-4 text-sm leading-relaxed text-gray-700">
      <h1 className="font-serif text-3xl font-extrabold text-gray-900">Privacy Policy</h1>
      <p>
        <b>{s.siteName}</b> respects your privacy and handles personal data in accordance with applicable data protection laws (including the Swiss Federal Act on Data Protection, nFADP).
      </p>
      <h2 className="pt-2 font-bold text-gray-900">1. Information We Collect</h2>
      <p>When you place an order or request a quote, we collect your name, phone/WhatsApp number, email address, delivery address, customisation wording and any files you upload.</p>
      <h2 className="pt-2 font-bold text-gray-900">2. How We Use Your Data</h2>
      <p>We use this information solely to prepare design proofs, print and deliver your order, and communicate with you about your request. We never sell or rent your data to third parties.</p>
      <h2 className="pt-2 font-bold text-gray-900">3. Contact</h2>
      <p>To update or delete your data, contact us at <a className="text-brand-600 underline" href={`mailto:${s.email}`}>{s.email}</a>.</p>
    </div>
  );
}

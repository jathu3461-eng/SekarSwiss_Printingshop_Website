import { changePasswordAction, sendTestEmailAction, updateSettingsAction } from "@/app/admin/actions";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; err?: string }>;
}) {
  const [{ saved, err }, s] = await Promise.all([searchParams, getSettings()]);
  const brevoReady = Boolean(s.brevoApiKey || process.env.BREVO_API_KEY);
  const smtpReady = Boolean((s.smtpUser || process.env.SMTP_USER) && (s.smtpPass || process.env.SMTP_PASS));
  const emailReady = brevoReady || smtpReady;

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-extrabold text-gray-900">Website &amp; Email Settings</h1>
        <p className="text-sm text-gray-500">Update contact numbers, WhatsApp, order notification email, currency and branding.</p>
      </div>

      {saved === "password" && (
        <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">Admin password updated successfully.</div>
      )}
      {saved === "testmail" && (
        <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">Test email sent to {s.orderEmail}! Check your inbox (and Spam folder).</div>
      )}
      {err && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {err === "wrong"
            ? "Current password is incorrect."
            : err === "short"
              ? "New password must be at least 8 characters."
              : err === "NOT_CONFIGURED"
                ? "Email is not configured yet. Enter a Brevo API Key or Gmail App Password below and save."
                : err === "SMTP_BLOCKED"
                  ? "Your current Wi-Fi/network blocks Gmail SMTP ports (465 & 587). Either paste a free Brevo API Key below (uses HTTPS, works on every network) or try on mobile hotspot / deployed Vercel server."
                  : err}
        </div>
      )}

      <div className={`card space-y-4 p-5 ${emailReady ? "border-green-200 bg-green-50/50" : "border-amber-200 bg-amber-50/70"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-gray-900">
              Email Delivery Status: {brevoReady ? "Active (Brevo HTTPS)" : smtpReady ? "Active (Gmail SMTP)" : "Not Configured"}
            </p>
            <p className="text-xs text-gray-600">
              Company orders go to <b>{s.orderEmail}</b> and customers get a confirmation email automatically.
            </p>
          </div>
          <form action={sendTestEmailAction}>
            <button className="btn-outline btn-sm">Send Test Email</button>
          </form>
        </div>

        <form action={updateSettingsAction} className="grid gap-3 border-t border-black/10 pt-4 sm:grid-cols-2">
          <div>
            <label className="label text-xs">Sender Gmail</label>
            <input name="smtpUser" defaultValue={s.smtpUser || "jathuthana76@gmail.com"} className="input py-2 text-sm" />
          </div>
          <div>
            <label className="label text-xs">
              Gmail App Password (16 chars){" "}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="text-brand-600 underline">
                Get it here
              </a>
            </label>
            <input name="smtpPass" type="password" placeholder={s.smtpPass ? "Saved (enter new to change)" : "Paste 16-char app password"} className="input py-2 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="label text-xs">
              Brevo API Key (HTTPS – works even if Wi-Fi blocks Gmail SMTP){" "}
              <a href="https://app.brevo.com/settings/keys/api" target="_blank" rel="noreferrer" className="text-brand-600 underline">
                Free key here
              </a>
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input name="brevoApiKey" type="password" placeholder={s.brevoApiKey ? "Saved (enter new to change)" : "xkeysib-… (optional if SMTP works)"} className="input py-2 text-sm flex-1" />
              <button className="btn-primary btn-sm px-6 py-2.5">Save Email Setup</button>
            </div>
          </div>
        </form>
      </div>

      <form action={updateSettingsAction} className="card space-y-4 p-6">
        <h2 className="font-serif text-lg font-bold text-gray-900">Business &amp; Notification Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Company Name</label><input name="siteName" defaultValue={s.siteName} className="input" /></div>
          <div><label className="label">Tagline</label><input name="tagline" defaultValue={s.tagline} className="input" /></div>
          <div><label className="label">Phone Number</label><input name="phone" defaultValue={s.phone} className="input" /></div>
          <div><label className="label">WhatsApp Number (with country code)</label><input name="whatsapp" defaultValue={s.whatsapp} className="input" /></div>
          <div><label className="label">Public Contact Email</label><input name="email" defaultValue={s.email} className="input" /></div>
          <div><label className="label">Order Notification Email(s)</label><input name="orderEmail" defaultValue={s.orderEmail} className="input" /></div>
          <div><label className="label">Currency Label (e.g. Rs. or CHF)</label><input name="currency" defaultValue={s.currency} className="input" /></div>
          <div><label className="label">Delivery Badge Text</label><input name="deliveryNote" defaultValue={s.deliveryNote} className="input" /></div>
          <div><label className="label">Address</label><input name="address" defaultValue={s.address} className="input" /></div>
          <div><label className="label">Google Maps Embed URL</label><input name="mapEmbed" defaultValue={s.mapEmbed} className="input" placeholder="https://www.google.com/maps?q=...&output=embed" /></div>
          <div><label className="label">Opening Hours</label><input name="openingHours" defaultValue={s.openingHours} className="input" /></div>
          <div><label className="label">Website Domain</label><input name="website" defaultValue={s.website} className="input" /></div>
          <div><label className="label">Facebook URL</label><input name="facebook" defaultValue={s.facebook} className="input" /></div>
          <div><label className="label">Instagram URL</label><input name="instagram" defaultValue={s.instagram} className="input" /></div>
          <div><label className="label">YouTube URL</label><input name="youtube" defaultValue={s.youtube} className="input" /></div>
          <div><label className="label">TikTok URL</label><input name="tiktok" defaultValue={s.tiktok} className="input" /></div>
        </div>
        <div><label className="label">About Us Title</label><input name="aboutTitle" defaultValue={s.aboutTitle} className="input" /></div>
        <div><label className="label">About Us Text</label><textarea name="aboutText" rows={4} defaultValue={s.aboutText} className="input" /></div>
        <div><label className="label">Order Form Disclaimer Note</label><input name="orderNote" defaultValue={s.orderNote} className="input" /></div>

        <div className="border-t border-gray-100 pt-4">
          <h3 className="font-serif text-base font-bold text-gray-900">Bank Transfer Details</h3>
          <p className="mb-3 text-xs text-gray-500">Shown on Contact, Checkout, Order Confirmation, Footer and Customer Emails.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Account Holder</label><input name="bankHolder" defaultValue={s.bankHolder} className="input" /></div>
            <div><label className="label">Bank Name</label><input name="bankName" defaultValue={s.bankName} className="input" /></div>
            <div><label className="label">Bank Branch / Address</label><input name="bankBranch" defaultValue={s.bankBranch} className="input" /></div>
            <div><label className="label">A/C No</label><input name="bankAccount" defaultValue={s.bankAccount} className="input font-mono" /></div>
            <div><label className="label">SWIFT / BIC</label><input name="bankSwift" defaultValue={s.bankSwift} className="input font-mono" /></div>
            <div><label className="label">IBAN</label><input name="bankIban" defaultValue={s.bankIban} className="input font-mono" /></div>
          </div>
        </div>
        <button className="btn-primary">Save Settings</button>
      </form>

      <form action={changePasswordAction} className="card space-y-4 p-6">
        <h2 className="font-serif text-lg font-bold text-gray-900">Change Admin Password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Current Password</label><input name="currentPassword" type="password" required className="input" /></div>
          <div><label className="label">New Password (min 8 chars)</label><input name="newPassword" type="password" required minLength={8} className="input" /></div>
        </div>
        <button className="btn-outline">Update Password</button>
      </form>
    </div>
  );
}

import nodemailer from "nodemailer";
import { getSettings } from "./settings";
import { formatDate, formatPrice, statusInfo } from "./utils";

type MailInput = { to: string; subject: string; html: string; replyTo?: string };
type MailResult = { ok: boolean; error?: string };

async function sendViaSmtp(
  user: string,
  pass: string,
  from: string,
  { to, subject, html, replyTo }: MailInput,
): Promise<MailResult> {
  const cleanPass = pass.replace(/\s+/g, "");
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const ports = [
    { port: 465, secure: true },
    { port: 587, secure: false },
  ];

  for (let i = 0; i < ports.length; i++) {
    const { port, secure } = ports[i];
    try {
      const client = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass: cleanPass },
        connectionTimeout: 8000,
        socketTimeout: 10000,
        family: 4,
      } as nodemailer.TransportOptions & { family?: number });

      await client.sendMail({ from, to, subject, html, replyTo });
      return { ok: true };
    } catch (err) {
      const e = err as { code?: string; message?: string };
      const isTimeout = e.code === "ETIMEDOUT" || e.code === "ESOCKET";
      if (isTimeout && i === 0) continue; // Retry once on port 587
      console.error(`SMTP (${port}) failed:`, e.code, e.message);
      return { ok: false, error: isTimeout ? "SMTP_BLOCKED" : e.message || "SMTP error" };
    }
  }
  return { ok: false, error: "SMTP_BLOCKED" };
}

/** Sends an email and returns status + error reason if failed. */
export async function sendMailResult(input: MailInput): Promise<MailResult> {
  const s = await getSettings();
  const brevoKey = (s.brevoApiKey || process.env.BREVO_API_KEY || "").trim();
  const user = (s.smtpUser || process.env.SMTP_USER || "").trim();
  const pass = (s.smtpPass || process.env.SMTP_PASS || "").trim();

  if (brevoKey) {
    try {
      const toList = input.to
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean)
        .map((email) => ({ email }));
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": brevoKey, "content-type": "application/json" },
        body: JSON.stringify({
          sender: { name: s.siteName, email: user || s.orderEmail },
          to: toList,
          subject: input.subject,
          htmlContent: input.html,
          ...(input.replyTo ? { replyTo: { email: input.replyTo } } : {}),
        }),
      });
      if (res.ok) return { ok: true };
      const errText = await res.text();
      console.error("Brevo API failed:", errText);
      return { ok: false, error: `Brevo error: ${errText.slice(0, 160)}` };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Brevo request failed";
      console.error("Brevo API exception:", msg);
      return { ok: false, error: msg };
    }
  }

  if (user && pass) {
    const from = process.env.MAIL_FROM || `${s.siteName} <${user}>`;
    return sendViaSmtp(user, pass, from, input);
  }

  console.log("\n================ EMAIL (not configured – console only) ================");
  console.log(`To: ${input.to}\nSubject: ${input.subject}\n`);
  console.log(input.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 1500));
  console.log("=======================================================================\n");
  return { ok: false, error: "NOT_CONFIGURED" };
}

/** Sends an email. Returns true on success. */
export async function sendMail(input: MailInput): Promise<boolean> {
  return (await sendMailResult(input)).ok;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function absolute(url: string) {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${process.env.SITE_URL || "http://localhost:3000"}${url}`;
}

type OrderForEmail = {
  orderNo: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  requiredDate: Date | null;
  delivery: string;
  notes: string;
  fileUrl: string;
  status: string;
  estTotal: number;
  createdAt: Date;
  items: {
    productCode: string;
    nameSnapshot: string;
    imageSnapshot: string;
    priceSnapshot: number;
    priceType: string;
    qty: number;
    options: string;
  }[];
};

function wrap(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f8ebee;font-family:Arial,Helvetica,sans-serif;color:#222">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
  <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;background:#fff;border-radius:14px;overflow:hidden">
  <tr><td style="background:#E00000;color:#fff;padding:20px 24px"><div style="font-size:22px;font-weight:bold;letter-spacing:1px">SEKAR SWISS</div>
  <div style="font-size:13px;opacity:.9">${esc(title)}</div></td></tr>
  <tr><td style="padding:24px">${body}</td></tr>
  <tr><td style="background:#8A0000;color:#fff;padding:14px 24px;font-size:12px">SEKAR SWISS · Sekar Offset Printers (P) Ltd</td></tr>
  </table></td></tr></table></body></html>`;
}

function itemsTable(order: OrderForEmail, currency: string) {
  const rows = order.items
    .map(
      (i) => `<tr>
      <td style="padding:8px;border-bottom:1px solid #eee">${i.imageSnapshot ? `<img src="${esc(absolute(i.imageSnapshot))}" width="60" style="border-radius:6px;display:block"/>` : ""}</td>
      <td style="padding:8px;border-bottom:1px solid #eee"><b>${esc(i.nameSnapshot)}</b><br/><span style="color:#888;font-size:12px">${esc(i.productCode)}</span>${i.options ? `<br/><span style="font-size:12px">${esc(i.options)}</span>` : ""}${i.imageSnapshot ? `<br/><a style="font-size:12px;color:#E00000" href="${esc(absolute(i.imageSnapshot))}">View image</a>` : ""}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${i.qty}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${i.priceType === "REQUEST" ? "On request" : formatPrice(i.priceSnapshot, currency)}</td>
    </tr>`,
    )
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse">
    <tr style="background:#fbecee"><th></th><th align="left" style="padding:8px">Product</th><th style="padding:8px">Qty</th><th align="right" style="padding:8px">Unit price</th></tr>
    ${rows}
    <tr><td colspan="3" style="padding:10px 8px;text-align:right"><b>Estimated total</b></td><td style="padding:10px 8px;text-align:right"><b>${formatPrice(order.estTotal, currency)}</b></td></tr>
  </table>`;
}

function detailRow(label: string, value: string) {
  return `<tr><td style="padding:6px 0;color:#777;width:160px;vertical-align:top">${label}</td><td style="padding:6px 0">${value}</td></tr>`;
}

export async function sendOrderEmails(order: OrderForEmail) {
  const s = await getSettings();
  const cur = s.currency;
  const fileLink = order.fileUrl
    ? `<a href="${esc(absolute(order.fileUrl))}" style="color:#E00000">Download attachment</a>`
    : "-";

  const adminBody = `
    <h2 style="margin:0 0 4px;color:#E00000">New order: ${esc(order.orderNo)}</h2>
    <p style="margin:0 0 16px;color:#666">Received ${formatDate(order.createdAt, true)}</p>
    <h3 style="margin:16px 0 8px">Customer</h3>
    <table style="font-size:14px">
      ${detailRow("Name", esc(order.name))}
      ${detailRow("Phone", `<a href="tel:${esc(order.phone)}">${esc(order.phone)}</a>`)}
      ${detailRow("WhatsApp", order.whatsapp ? `<a href="https://wa.me/${order.whatsapp.replace(/[^0-9]/g, "")}">${esc(order.whatsapp)}</a>` : "-")}
      ${detailRow("Email", `<a href="mailto:${esc(order.email)}">${esc(order.email)}</a>`)}
      ${detailRow("Address", esc(order.address || "-"))}
      ${detailRow("Required date", formatDate(order.requiredDate))}
      ${detailRow("Delivery", order.delivery === "DELIVERY" ? "Delivery" : "Pickup")}
      ${detailRow("Attachment", fileLink)}
    </table>
    <h3 style="margin:20px 0 8px">Products</h3>
    ${itemsTable(order, cur)}
    <h3 style="margin:20px 0 8px">Customisation / notes</h3>
    <div style="white-space:pre-wrap;background:#faf7f7;padding:12px;border-radius:8px;font-size:14px">${esc(order.notes || "-")}</div>
    <p style="margin-top:24px"><a href="${esc(absolute(`/admin/orders`))}" style="background:#E00000;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Open in Admin</a></p>`;

  const recipients = s.orderEmail
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean)
    .join(",");

  const adminOk = await sendMail({
    to: recipients,
    subject: `New Order ${order.orderNo} – ${order.name}`,
    html: wrap("New order received", adminBody),
    replyTo: order.email,
  });

  const customerBody = `
    <h2 style="margin:0 0 8px;color:#E00000">Thank you for your order, ${esc(order.name)}!</h2>
    <p>Your order has been submitted successfully. Our team at <b>${esc(s.siteName)}</b> will contact you shortly to confirm the design proof and final quotation.</p>
    <div style="background:#fff1f2;border-radius:10px;padding:14px 16px;margin:16px 0">
      <div style="font-size:12px;color:#8b0414;text-transform:uppercase">Order Reference</div>
      <div style="font-size:20px;font-weight:bold;color:#E00000;margin-top:2px">${esc(order.orderNo)}</div>
      <div style="font-size:12px;color:#666;margin-top:4px">Placed on ${formatDate(order.createdAt, true)} · Required Date: ${formatDate(order.requiredDate)} · ${order.delivery === "DELIVERY" ? "Delivery" : "Pickup"}</div>
    </div>
    ${itemsTable(order, cur)}
    ${order.notes ? `<h3 style="margin:18px 0 6px;font-size:14px">Your Customisation Notes</h3><div style="white-space:pre-wrap;background:#faf7f7;padding:10px 12px;border-radius:8px;font-size:13px">${esc(order.notes)}</div>` : ""}
    <div style="background:#fffaf0;border:1px solid #f6d58e;border-radius:10px;padding:14px 16px;margin:18px 0">
      <div style="font-size:13px;font-weight:bold;color:#8a0000;margin-bottom:8px">Bank Transfer Details (CHF)</div>
      <table style="font-size:13px;width:100%;border-collapse:collapse">
        ${detailRow("Account Holder", esc(s.bankHolder))}
        ${detailRow("Bank", esc(s.bankName))}
        ${detailRow("Branch", esc(s.bankBranch))}
        ${detailRow("A/C No", `<b>${esc(s.bankAccount)}</b>`)}
        ${detailRow("SWIFT / BIC", `<b>${esc(s.bankSwift)}</b>`)}
        ${detailRow("IBAN", `<b>${esc(s.bankIban)}</b>`)}
        ${detailRow("Payment Email", `<a href="mailto:${esc(s.email)}" style="color:#E00000">${esc(s.email)}</a>`)}
      </table>
      <p style="margin:8px 0 0;font-size:12px;color:#666">Please quote your Order Reference <b>${esc(order.orderNo)}</b> when making a transfer.</p>
    </div>
    <p style="color:#777;font-size:13px;margin-top:16px">${esc(s.orderNote)}</p>
    <p style="margin-top:20px"><a style="background:#E00000;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:bold" href="${esc(absolute(`/track?order=${order.orderNo}`))}">Track Your Order</a></p>
    <p style="margin-top:18px;font-size:13px;color:#555">Need help? Call <b>${esc(s.phone)}</b> or reply to this email.</p>`;

  const customerOk = await sendMail({
    to: order.email,
    subject: `Order Confirmed ${order.orderNo} – ${s.siteName}`,
    html: wrap("Order Confirmation", customerBody),
    replyTo: s.orderEmail || s.email,
  });

  return adminOk && customerOk;
}

export async function sendStatusEmail(order: { orderNo: string; name: string; email: string; status: string }, note: string) {
  const info = statusInfo(order.status);
  const body = `<h2 style="margin:0 0 8px;color:#E00000">Order update: ${esc(order.orderNo)}</h2>
    <p>Hello ${esc(order.name)}, your order status is now <b>${esc(info.label)}</b>.</p>
    ${note ? `<p style="white-space:pre-wrap">${esc(note)}</p>` : ""}
    <p><a style="color:#E00000" href="${esc(absolute(`/track?order=${order.orderNo}`))}">Track your order</a></p>`;
  return sendMail({ to: order.email, subject: `Order ${order.orderNo}: ${info.label}`, html: wrap("Order update", body) });
}

export async function sendQuoteEmail(q: { name: string; phone: string; email: string; subject: string; message: string; fileUrl: string }) {
  const s = await getSettings();
  const body = `<h2 style="margin:0 0 12px;color:#E00000">New quote request</h2>
    <table style="font-size:14px">
    ${detailRow("Name", esc(q.name))}
    ${detailRow("Phone", esc(q.phone))}
    ${detailRow("Email", esc(q.email))}
    ${detailRow("Subject", esc(q.subject || "-"))}
    ${detailRow("Attachment", q.fileUrl ? `<a href="${esc(absolute(q.fileUrl))}">Download</a>` : "-")}
    </table>
    <div style="white-space:pre-wrap;background:#faf7f7;padding:12px;border-radius:8px;margin-top:12px">${esc(q.message)}</div>`;
  return sendMail({ to: s.orderEmail, subject: `Quote request – ${q.name}`, html: wrap("Quote request", body), replyTo: q.email });
}

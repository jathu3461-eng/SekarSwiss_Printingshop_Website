import nodemailer from "nodemailer";
import { getSettings } from "./settings";
import { formatDate, formatPrice, statusInfo } from "./utils";

type MailInput = { to: string; subject: string; html: string; replyTo?: string };

async function transporter() {
  const s = await getSettings();
  const user = s.smtpUser || process.env.SMTP_USER || "";
  const pass = s.smtpPass || process.env.SMTP_PASS || "";
  if (!user || !pass) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  return {
    from: process.env.MAIL_FROM || `${s.siteName} <${user}>`,
    client: nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user, pass: pass.replace(/\s+/g, "") },
    }),
  };
}

/** Sends an email. Returns true on success. In development without SMTP, logs to the console. */
export async function sendMail({ to, subject, html, replyTo }: MailInput): Promise<boolean> {
  const t = await transporter();
  if (!t) {
    console.log("\n================ EMAIL (SMTP not configured – console only) ================");
    console.log(`To: ${to}\nSubject: ${subject}\n`);
    console.log(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 1500));
    console.log("==========================================================================\n");
    return false;
  }
  try {
    await t.client.sendMail({
      from: t.from,
      to,
      subject,
      html,
      replyTo,
    });
    return true;
  } catch (err) {
    console.error("Email sending failed:", err);
    return false;
  }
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
  return `<!doctype html><html><body style="margin:0;background:#f6f1f2;font-family:Arial,Helvetica,sans-serif;color:#222">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
  <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;background:#fff;border-radius:14px;overflow:hidden">
  <tr><td style="background:#C90018;color:#fff;padding:20px 24px"><div style="font-size:22px;font-weight:bold;letter-spacing:1px">SEKAR SWISS</div>
  <div style="font-size:13px;opacity:.9">${esc(title)}</div></td></tr>
  <tr><td style="padding:24px">${body}</td></tr>
  <tr><td style="background:#7a0010;color:#fff;padding:14px 24px;font-size:12px">SEKAR SWISS · Sekar Offset Printers (P) Ltd</td></tr>
  </table></td></tr></table></body></html>`;
}

function itemsTable(order: OrderForEmail, currency: string) {
  const rows = order.items
    .map(
      (i) => `<tr>
      <td style="padding:8px;border-bottom:1px solid #eee">${i.imageSnapshot ? `<img src="${esc(absolute(i.imageSnapshot))}" width="60" style="border-radius:6px;display:block"/>` : ""}</td>
      <td style="padding:8px;border-bottom:1px solid #eee"><b>${esc(i.nameSnapshot)}</b><br/><span style="color:#888;font-size:12px">${esc(i.productCode)}</span>${i.options ? `<br/><span style="font-size:12px">${esc(i.options)}</span>` : ""}${i.imageSnapshot ? `<br/><a style="font-size:12px;color:#C90018" href="${esc(absolute(i.imageSnapshot))}">View image</a>` : ""}</td>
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
    ? `<a href="${esc(absolute(order.fileUrl))}" style="color:#C90018">Download attachment</a>`
    : "-";

  const adminBody = `
    <h2 style="margin:0 0 4px;color:#C90018">New order: ${esc(order.orderNo)}</h2>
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
    <p style="margin-top:24px"><a href="${esc(absolute(`/admin/orders`))}" style="background:#C90018;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Open in Admin</a></p>`;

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
    <h2 style="margin:0 0 8px;color:#C90018">Thank you for your order, ${esc(order.name)}!</h2>
    <p>Your order has been submitted successfully. Our team at <b>${esc(s.siteName)}</b> will contact you shortly to confirm the design proof and final quotation.</p>
    <div style="background:#fff1f2;border-radius:10px;padding:14px 16px;margin:16px 0">
      <div style="font-size:12px;color:#8b0414;text-transform:uppercase">Order Reference</div>
      <div style="font-size:20px;font-weight:bold;color:#C90018;margin-top:2px">${esc(order.orderNo)}</div>
      <div style="font-size:12px;color:#666;margin-top:4px">Placed on ${formatDate(order.createdAt, true)} · Required Date: ${formatDate(order.requiredDate)} · ${order.delivery === "DELIVERY" ? "Delivery" : "Pickup"}</div>
    </div>
    ${itemsTable(order, cur)}
    ${order.notes ? `<h3 style="margin:18px 0 6px;font-size:14px">Your Customisation Notes</h3><div style="white-space:pre-wrap;background:#faf7f7;padding:10px 12px;border-radius:8px;font-size:13px">${esc(order.notes)}</div>` : ""}
    <p style="color:#777;font-size:13px;margin-top:16px">${esc(s.orderNote)}</p>
    <p style="margin-top:20px"><a style="background:#C90018;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:bold" href="${esc(absolute(`/track?order=${order.orderNo}`))}">Track Your Order</a></p>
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
  const body = `<h2 style="margin:0 0 8px;color:#C90018">Order update: ${esc(order.orderNo)}</h2>
    <p>Hello ${esc(order.name)}, your order status is now <b>${esc(info.label)}</b>.</p>
    ${note ? `<p style="white-space:pre-wrap">${esc(note)}</p>` : ""}
    <p><a style="color:#C90018" href="${esc(absolute(`/track?order=${order.orderNo}`))}">Track your order</a></p>`;
  return sendMail({ to: order.email, subject: `Order ${order.orderNo}: ${info.label}`, html: wrap("Order update", body) });
}

export async function sendQuoteEmail(q: { name: string; phone: string; email: string; subject: string; message: string; fileUrl: string }) {
  const s = await getSettings();
  const body = `<h2 style="margin:0 0 12px;color:#C90018">New quote request</h2>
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

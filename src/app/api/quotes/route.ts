import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { sendQuoteEmail } from "@/lib/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { ATTACHMENT_TYPES, UploadError, saveUpload } from "@/lib/upload";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(5).max(40),
  email: z.string().trim().email().max(150),
  subject: z.string().trim().max(150).optional().default(""),
  message: z.string().trim().min(4).max(3000),
});

export async function POST(req: Request) {
  const ip = await clientIp();
  if (!rateLimit(`quote:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Please wait or contact us on WhatsApp." }, { status: 429 });
  }

  try {
    const fd = await req.formData();
    if (String(fd.get("website_hp") || "").trim()) {
      return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
    }
    const parsed = schema.safeParse({
      name: fd.get("name"),
      phone: fd.get("phone"),
      email: fd.get("email"),
      subject: fd.get("subject") || "",
      message: fd.get("message"),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
    }

    let fileUrl = "";
    const file = fd.get("file");
    if (file instanceof File && file.size > 0) {
      fileUrl = await saveUpload(file, "quotes", ATTACHMENT_TYPES, 10);
    }

    const q = await prisma.quotation.create({ data: { ...parsed.data, fileUrl } });
    await sendQuoteEmail(q);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error(err);
    return NextResponse.json({ error: "Could not send request." }, { status: 500 });
  }
}

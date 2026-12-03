import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { sendOrderEmails } from "@/lib/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { ATTACHMENT_TYPES, UploadError, saveUpload } from "@/lib/upload";
import { isOrderable } from "@/lib/utils";

const itemSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().min(1).max(100000),
  options: z.string().max(400).optional().default(""),
});

const orderSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().min(5).max(40),
  whatsapp: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  requiredDate: z.string().optional().default(""),
  delivery: z.enum(["PICKUP", "DELIVERY"]).default("PICKUP"),
  notes: z.string().trim().max(3000).optional().default(""),
  items: z.array(itemSchema).min(1),
});

export async function POST(req: Request) {
  const ip = await clientIp();
  if (!rateLimit(`order:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many orders from your network. Please wait a bit or use WhatsApp." }, { status: 429 });
  }

  try {
    const fd = await req.formData();
    if (String(fd.get("website_hp") || "").trim()) {
      return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
    }

    let rawItems: unknown = [];
    try {
      rawItems = JSON.parse(String(fd.get("items") || "[]"));
    } catch {
      return NextResponse.json({ error: "Invalid cart items" }, { status: 400 });
    }

    const parsed = orderSchema.safeParse({
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      whatsapp: fd.get("whatsapp") || "",
      address: fd.get("address") || "",
      requiredDate: fd.get("requiredDate") || "",
      delivery: fd.get("delivery") || "PICKUP",
      notes: fd.get("notes") || "",
      items: rawItems,
    });

    if (!parsed.success) {
      return NextResponse.json({ error: "Please check all required fields." }, { status: 400 });
    }
    const data = parsed.data;
    if (data.delivery === "DELIVERY" && data.address.length < 4) {
      return NextResponse.json({ error: "Delivery address is required." }, { status: 400 });
    }

    // Optional file upload
    let fileUrl = "";
    const file = fd.get("file");
    if (file instanceof File && file.size > 0) {
      fileUrl = await saveUpload(file, "orders", ATTACHMENT_TYPES, 10);
    }

    // Re-validate products, prices & stock on the server
    const productIds = data.items.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }], take: 1 } },
    });
    const byId = new Map(dbProducts.map((p) => [p.id, p]));

    let estTotal = 0;
    const orderItemsData: {
      productId: string;
      productCode: string;
      nameSnapshot: string;
      imageSnapshot: string;
      priceSnapshot: number;
      priceType: string;
      qty: number;
      options: string;
    }[] = [];
    for (const reqItem of data.items) {
      const p = byId.get(reqItem.productId);
      if (!p || !isOrderable(p)) {
        return NextResponse.json({ error: `${p?.name || "A product"} is no longer available.` }, { status: 400 });
      }
      if (reqItem.qty < p.minQty) {
        return NextResponse.json({ error: `${p.name} requires a minimum quantity of ${p.minQty}.` }, { status: 400 });
      }
      if (p.stockMode === "PHYSICAL" && reqItem.qty > p.stockQty) {
        return NextResponse.json({ error: `Only ${p.stockQty} left in stock for ${p.name}.` }, { status: 400 });
      }
      if (p.priceType !== "REQUEST") estTotal += p.price * reqItem.qty;
      orderItemsData.push({
        productId: p.id,
        productCode: p.code,
        nameSnapshot: p.name,
        imageSnapshot: p.images[0]?.url || "",
        priceSnapshot: p.price,
        priceType: p.priceType,
        qty: reqItem.qty,
        options: reqItem.options || "",
      });
    }

    // Create unique order number SS-ORD-YYYY-XXXX
    const year = new Date().getFullYear();
    const prefix = `SS-ORD-${year}-`;
    const latest = await prisma.order.findFirst({
      where: { orderNo: { startsWith: prefix } },
      orderBy: { orderNo: "desc" },
      select: { orderNo: true },
    });
    const nextNum = latest ? Number(latest.orderNo.replace(prefix, "")) + 1 : 1;
    const orderNo = `${prefix}${String(nextNum).padStart(4, "0")}`;

    const order = await prisma.$transaction(async (tx) => {
      for (const reqItem of data.items) {
        const p = byId.get(reqItem.productId)!;
        if (p.stockMode === "PHYSICAL") {
          const newQty = Math.max(0, p.stockQty - reqItem.qty);
          await tx.product.update({
            where: { id: p.id },
            data: { stockQty: newQty, available: newQty > 0 },
          });
        }
      }
      return tx.order.create({
        data: {
          orderNo,
          name: data.name,
          email: data.email,
          phone: data.phone,
          whatsapp: data.whatsapp || data.phone,
          address: data.address,
          requiredDate: data.requiredDate ? new Date(data.requiredDate) : null,
          delivery: data.delivery,
          notes: data.notes,
          fileUrl,
          estTotal,
          status: "NEW",
          items: { create: orderItemsData },
          history: { create: { status: "NEW", note: "Order submitted online" } },
        },
        include: { items: true },
      });
    });

    const emailSent = await sendOrderEmails(order);
    if (emailSent) {
      await prisma.order.update({ where: { id: order.id }, data: { emailSent: true } });
    }

    return NextResponse.json({ ok: true, orderNo: order.orderNo });
  } catch (err) {
    if (err instanceof UploadError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Could not process your order. Please try again." }, { status: 500 });
  }
}

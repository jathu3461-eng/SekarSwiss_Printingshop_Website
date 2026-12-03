import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const digits = (s: string) => s.replace(/[^0-9]/g, "");

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderNo = (searchParams.get("orderNo") || "").trim().toUpperCase();
  const phone = digits(searchParams.get("phone") || "");

  if (!orderNo || phone.length < 5) {
    return NextResponse.json({ error: "Enter both order reference and phone number." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNo },
    include: {
      items: { select: { id: true, nameSnapshot: true, qty: true, options: true } },
      history: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const phoneMatch = digits(order.phone).endsWith(phone.slice(-6)) || digits(order.whatsapp).endsWith(phone.slice(-6));
  if (!phoneMatch) {
    return NextResponse.json({ error: "Phone number does not match this order." }, { status: 404 });
  }

  return NextResponse.json({
    orderNo: order.orderNo,
    name: order.name,
    status: order.status,
    estTotal: order.estTotal,
    createdAt: order.createdAt,
    requiredDate: order.requiredDate,
    items: order.items,
    history: order.history,
  });
}

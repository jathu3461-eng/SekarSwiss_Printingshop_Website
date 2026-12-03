import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const csv = (v: string | number | null | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const header = ["Order No", "Date", "Status", "Customer", "Phone", "WhatsApp", "Email", "Delivery", "Est Total", "Items"].join(",");
  const rows = orders.map((o) =>
    [
      csv(o.orderNo),
      csv(o.createdAt.toISOString()),
      csv(o.status),
      csv(o.name),
      csv(o.phone),
      csv(o.whatsapp),
      csv(o.email),
      csv(o.delivery),
      csv(o.estTotal),
      csv(o.items.map((i) => `${i.nameSnapshot} x${i.qty}`).join("; ")),
    ].join(","),
  );

  return new NextResponse([header, ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sekarswiss-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

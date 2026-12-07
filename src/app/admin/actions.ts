"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendMailResult, sendOrderEmails, sendStatusEmail } from "@/lib/email";
import { getSettings } from "@/lib/settings";
import { deleteUpload, filesFrom, saveUpload } from "@/lib/upload";
import { slugify } from "@/lib/utils";

function refreshAll() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

async function uniqueCategorySlug(base: string, excludeId?: string) {
  let s = slugify(base);
  let i = 1;
  while (await prisma.category.findFirst({ where: { slug: s, ...(excludeId ? { NOT: { id: excludeId } } : {}) } })) {
    s = `${slugify(base)}-${++i}`;
  }
  return s;
}

async function uniqueProductSlug(base: string, excludeId?: string) {
  let s = slugify(base);
  let i = 1;
  while (await prisma.product.findFirst({ where: { slug: s, ...(excludeId ? { NOT: { id: excludeId } } : {}) } })) {
    s = `${slugify(base)}-${++i}`;
  }
  return s;
}

// ---------- CATEGORIES ----------
export async function createCategoryAction(fd: FormData) {
  await requireAdmin();
  const name = String(fd.get("name") || "").trim();
  if (!name) return;
  const description = String(fd.get("description") || "").trim();
  const sortOrder = Number(fd.get("sortOrder") || 0);
  const showOnHome = fd.get("showOnHome") === "on";
  const active = fd.get("active") !== "off";

  let image = "";
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) image = await saveUpload(file, "categories");

  await prisma.category.create({
    data: { name, slug: await uniqueCategorySlug(name), description, image, sortOrder, showOnHome, active },
  });
  refreshAll();
}

export async function updateCategoryAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const name = String(fd.get("name") || "").trim();
  if (!id || !name) return;
  const description = String(fd.get("description") || "").trim();
  const sortOrder = Number(fd.get("sortOrder") || 0);
  const showOnHome = fd.get("showOnHome") === "on";
  const active = fd.get("active") === "on";

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return;
  let image = existing.image;
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    image = await saveUpload(file, "categories");
    await deleteUpload(existing.image);
  }

  await prisma.category.update({
    where: { id },
    data: { name, slug: await uniqueCategorySlug(name, id), description, image, sortOrder, showOnHome, active },
  });
  refreshAll();
}

export async function deleteCategoryAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) return; // Keep safe when products exist
  const cat = await prisma.category.delete({ where: { id } });
  await deleteUpload(cat.image);
  refreshAll();
}

// ---------- SUBCATEGORIES ----------
export async function createSubcategoryAction(fd: FormData) {
  await requireAdmin();
  const categoryId = String(fd.get("categoryId") || "");
  const name = String(fd.get("name") || "").trim();
  if (!categoryId || !name) return;
  const description = String(fd.get("description") || "").trim();
  const sortOrder = Number(fd.get("sortOrder") || 0);

  let slug = slugify(name);
  let i = 1;
  while (await prisma.subcategory.findFirst({ where: { categoryId, slug } })) {
    slug = `${slugify(name)}-${++i}`;
  }

  let image = "";
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) image = await saveUpload(file, "subcategories");

  await prisma.subcategory.create({ data: { categoryId, name, slug, description, image, sortOrder, active: true } });
  refreshAll();
}

export async function deleteSubcategoryAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const sub = await prisma.subcategory.delete({ where: { id } });
  await deleteUpload(sub.image);
  refreshAll();
}

// ---------- PRODUCTS ----------
function parseOptionsInput(raw: string) {
  // Format: one group per line: "Paper Finish: 350gsm Matt, 350gsm Glossy"
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const groups = lines
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return null;
      const name = line.slice(0, idx).trim();
      const values = line.slice(idx + 1).split(",").map((v) => v.trim()).filter(Boolean);
      return name && values.length ? { name, values } : null;
    })
    .filter(Boolean);
  return JSON.stringify(groups);
}

export async function createProductAction(fd: FormData) {
  await requireAdmin();
  const name = String(fd.get("name") || "").trim();
  const categoryId = String(fd.get("categoryId") || "");
  if (!name || !categoryId) return;

  const subcategoryId = String(fd.get("subcategoryId") || "") || null;
  const shortDescription = String(fd.get("shortDescription") || "").trim();
  const description = String(fd.get("description") || "").trim();
  const price = Math.max(0, Number(fd.get("price") || 0));
  const priceType = String(fd.get("priceType") || "FIXED");
  const priceUnit = String(fd.get("priceUnit") || "per piece").trim();
  const minQty = Math.max(1, Math.floor(Number(fd.get("minQty") || 1)));
  const stockMode = String(fd.get("stockMode") || "MADE_TO_ORDER");
  const stockQty = Math.max(0, Math.floor(Number(fd.get("stockQty") || 0)));
  const lowStockAt = Math.max(0, Math.floor(Number(fd.get("lowStockAt") || 10)));
  const available = fd.get("available") === "on";
  const published = fd.get("published") === "on";
  const featured = fd.get("featured") === "on";
  const options = parseOptionsInput(String(fd.get("optionsText") || ""));

  const total = await prisma.product.count();
  let num = total + 1;
  let code = `SS-P-${String(num).padStart(4, "0")}`;
  while (await prisma.product.findUnique({ where: { code } })) {
    code = `SS-P-${String(++num).padStart(4, "0")}`;
  }

  const uploaded: string[] = [];
  for (const f of filesFrom(fd, "images")) {
    uploaded.push(await saveUpload(f, "products"));
  }

  const product = await prisma.product.create({
    data: {
      code,
      name,
      slug: await uniqueProductSlug(name),
      categoryId,
      subcategoryId,
      shortDescription,
      description,
      price,
      priceType,
      priceUnit,
      minQty,
      stockMode,
      stockQty,
      lowStockAt,
      available: stockMode === "PHYSICAL" ? available && stockQty > 0 : available,
      published,
      featured,
      options,
      images: {
        create: uploaded.map((url, idx) => ({ url, sortOrder: idx + 1, isMain: idx === 0 })),
      },
    },
  });
  refreshAll();
  redirect(`/admin/products/${product.id}`);
}

export async function updateProductAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") || "");
  const name = String(fd.get("name") || "").trim();
  const categoryId = String(fd.get("categoryId") || "");
  if (!id || !name || !categoryId) return;

  const subcategoryId = String(fd.get("subcategoryId") || "") || null;
  const stockMode = String(fd.get("stockMode") || "MADE_TO_ORDER");
  const stockQty = Math.max(0, Math.floor(Number(fd.get("stockQty") || 0)));
  const available = fd.get("available") === "on";

  await prisma.product.update({
    where: { id },
    data: {
      name,
      slug: await uniqueProductSlug(name, id),
      categoryId,
      subcategoryId,
      shortDescription: String(fd.get("shortDescription") || "").trim(),
      description: String(fd.get("description") || "").trim(),
      price: Math.max(0, Number(fd.get("price") || 0)),
      priceType: String(fd.get("priceType") || "FIXED"),
      priceUnit: String(fd.get("priceUnit") || "per piece").trim(),
      minQty: Math.max(1, Math.floor(Number(fd.get("minQty") || 1))),
      stockMode,
      stockQty,
      lowStockAt: Math.max(0, Math.floor(Number(fd.get("lowStockAt") || 10))),
      available: stockMode === "PHYSICAL" ? available && stockQty > 0 : available,
      published: fd.get("published") === "on",
      featured: fd.get("featured") === "on",
      options: parseOptionsInput(String(fd.get("optionsText") || "")),
    },
  });

  const files = filesFrom(fd, "images");
  if (files.length) {
    const existingCount = await prisma.productImage.count({ where: { productId: id } });
    for (let idx = 0; idx < files.length; idx++) {
      const url = await saveUpload(files[idx], "products");
      await prisma.productImage.create({
        data: { productId: id, url, sortOrder: existingCount + idx + 1, isMain: existingCount === 0 && idx === 0 },
      });
    }
  }

  refreshAll();
}

export async function toggleProductFieldAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const field = String(fd.get("field")) as "published" | "available" | "featured";
  if (!["published", "available", "featured"].includes(field)) return;
  const p = await prisma.product.findUnique({ where: { id } });
  if (!p) return;
  await prisma.product.update({ where: { id }, data: { [field]: !p[field] } });
  refreshAll();
}

export async function deleteProductAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const imgs = await prisma.productImage.findMany({ where: { productId: id } });
  await prisma.product.delete({ where: { id } });
  for (const img of imgs) await deleteUpload(img.url);
  refreshAll();
  redirect("/admin/products");
}

export async function setMainImageAction(fd: FormData) {
  await requireAdmin();
  const productId = String(fd.get("productId"));
  const imageId = String(fd.get("imageId"));
  await prisma.$transaction([
    prisma.productImage.updateMany({ where: { productId }, data: { isMain: false } }),
    prisma.productImage.update({ where: { id: imageId }, data: { isMain: true } }),
  ]);
  refreshAll();
}

export async function deleteProductImageAction(fd: FormData) {
  await requireAdmin();
  const imageId = String(fd.get("imageId"));
  const img = await prisma.productImage.delete({ where: { id: imageId } });
  await deleteUpload(img.url);
  if (img.isMain) {
    const next = await prisma.productImage.findFirst({ where: { productId: img.productId }, orderBy: { sortOrder: "asc" } });
    if (next) await prisma.productImage.update({ where: { id: next.id }, data: { isMain: true } });
  }
  refreshAll();
}

// ---------- STOCK & PRICE BULK ROW ----------
export async function updateStockPriceAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const price = Math.max(0, Number(fd.get("price") || 0));
  const stockMode = String(fd.get("stockMode") || "MADE_TO_ORDER");
  const stockQty = Math.max(0, Math.floor(Number(fd.get("stockQty") || 0)));
  const available = fd.get("available") === "on";
  await prisma.product.update({
    where: { id },
    data: {
      price,
      stockMode,
      stockQty,
      available: stockMode === "PHYSICAL" ? available && stockQty > 0 : available,
    },
  });
  refreshAll();
}

// ---------- ORDERS ----------
export async function updateOrderAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  const adminNotes = String(fd.get("adminNotes") || "");
  const statusNote = String(fd.get("statusNote") || "");
  const notifyCustomer = fd.get("notifyCustomer") === "on";

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) return;

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status,
      adminNotes,
      ...(existing.status !== status
        ? { history: { create: { status, note: statusNote || `Status updated to ${status}` } } }
        : {}),
    },
  });

  if (notifyCustomer && existing.status !== status) {
    await sendStatusEmail(updated, statusNote);
  }
  refreshAll();
}

export async function resendOrderEmailAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return;
  const ok = await sendOrderEmails(order);
  if (ok) await prisma.order.update({ where: { id }, data: { emailSent: true } });
  refreshAll();
}

// ---------- QUOTES ----------
export async function updateQuoteStatusAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  await prisma.quotation.update({ where: { id }, data: { status } });
  refreshAll();
}

// ---------- CONTENT: HERO, OFFERS, GALLERY ----------
export async function createHeroSlideAction(fd: FormData) {
  await requireAdmin();
  const title = String(fd.get("title") || "").trim();
  const file = fd.get("image");
  if (!title || !(file instanceof File) || file.size === 0) return;
  const image = await saveUpload(file, "hero");
  await prisma.heroSlide.create({
    data: {
      image,
      kicker: String(fd.get("kicker") || "").trim(),
      title,
      highlight: String(fd.get("highlight") || "").trim(),
      subtitle: String(fd.get("subtitle") || "").trim(),
      buttonText: String(fd.get("buttonText") || "Explore Our Products").trim(),
      link: String(fd.get("link") || "/products").trim(),
      sortOrder: Number(fd.get("sortOrder") || 0),
    },
  });
  refreshAll();
}

export async function deleteHeroSlideAction(fd: FormData) {
  await requireAdmin();
  const s = await prisma.heroSlide.delete({ where: { id: String(fd.get("id")) } });
  await deleteUpload(s.image);
  refreshAll();
}

export async function createOfferAction(fd: FormData) {
  await requireAdmin();
  const title = String(fd.get("title") || "").trim();
  if (!title) return;
  let image = "";
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) image = await saveUpload(file, "offers");
  await prisma.offer.create({
    data: {
      title,
      subtitle: String(fd.get("subtitle") || "").trim(),
      percent: Math.max(0, Math.floor(Number(fd.get("percent") || 0))),
      image,
      link: String(fd.get("link") || "/products").trim(),
      endsAt: fd.get("endsAt") ? new Date(String(fd.get("endsAt"))) : null,
      active: true,
    },
  });
  refreshAll();
}

export async function deleteOfferAction(fd: FormData) {
  await requireAdmin();
  const o = await prisma.offer.delete({ where: { id: String(fd.get("id")) } });
  await deleteUpload(o.image);
  refreshAll();
}

export async function addGalleryImagesAction(fd: FormData) {
  await requireAdmin();
  const caption = String(fd.get("caption") || "").trim();
  for (const f of filesFrom(fd, "images")) {
    const url = await saveUpload(f, "gallery");
    await prisma.galleryImage.create({ data: { url, caption } });
  }
  refreshAll();
}

export async function deleteGalleryImageAction(fd: FormData) {
  await requireAdmin();
  const g = await prisma.galleryImage.delete({ where: { id: String(fd.get("id")) } });
  await deleteUpload(g.url);
  refreshAll();
}

// ---------- SETTINGS & PASSWORD ----------
export async function updateSettingsAction(fd: FormData) {
  await requireAdmin();
  const keys = [
    "siteName", "tagline", "phone", "whatsapp", "email", "orderEmail", "smtpUser", "address", "mapEmbed",
    "website", "currency", "deliveryNote", "openingHours", "facebook", "instagram",
    "youtube", "tiktok", "aboutTitle", "aboutText", "orderNote",
    "bankHolder", "bankName", "bankBranch", "bankAccount", "bankSwift", "bankIban",
  ];
  for (const key of keys) {
    if (!fd.has(key)) continue;
    const value = String(fd.get(key) ?? "").trim();
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  const smtpPass = String(fd.get("smtpPass") ?? "").trim();
  if (smtpPass) {
    await prisma.setting.upsert({ where: { key: "smtpPass" }, update: { value: smtpPass }, create: { key: "smtpPass", value: smtpPass } });
  }
  const brevoApiKey = String(fd.get("brevoApiKey") ?? "").trim();
  if (brevoApiKey) {
    await prisma.setting.upsert({ where: { key: "brevoApiKey" }, update: { value: brevoApiKey }, create: { key: "brevoApiKey", value: brevoApiKey } });
  }
  refreshAll();
}

export async function changePasswordAction(fd: FormData) {
  const admin = await requireAdmin();
  const current = String(fd.get("currentPassword") || "");
  const next = String(fd.get("newPassword") || "");
  if (next.length < 8) return redirect("/admin/settings?err=short");
  const ok = await bcrypt.compare(current, admin.passwordHash);
  if (!ok) return redirect("/admin/settings?err=wrong");
  const passwordHash = await bcrypt.hash(next, 12);
  await prisma.adminUser.update({ where: { id: admin.id }, data: { passwordHash } });
  redirect("/admin/settings?saved=password");
}

export async function sendTestEmailAction() {
  await requireAdmin();
  const s = await getSettings();
  const res = await sendMailResult({
    to: s.orderEmail,
    subject: "SEKAR SWISS – Test Order Email",
    html: `<h2 style="color:#C90018">Email Setup Working!</h2><p>This is a test email from your SEKAR SWISS website to <b>${s.orderEmail}</b>.</p>`,
  });
  redirect(res.ok ? "/admin/settings?saved=testmail" : `/admin/settings?err=${encodeURIComponent(res.error || "smtp")}`);
}

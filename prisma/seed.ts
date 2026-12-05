import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin2026@gmail.com").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin2026@";
  const hash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, name: "Sekar Swiss Admin", passwordHash: hash },
  });

  // Default settings (don't overwrite if admin already customised them)
  const settings: Record<string, string> = {
    siteName: "SEKAR SWISS",
    tagline: "Your Ideas… Our Print Perfection!",
    phone: "+41 79 524 95 85",
    whatsapp: "+41795249585",
    email: "sekarswiss.ch@gmail.com",
    orderEmail: "jathuthana76@gmail.com",
    address: "Switzerland",
    website: "www.sekarswiss.ch",
    currency: "CHF",
    deliveryNote: "Fast Delivery",
    openingHours: "Mon – Sat: 9:00 AM – 7:00 PM",
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  // Only seed catalog if empty so admin edits are never wiped
  if ((await prisma.category.count()) > 0) {
    console.log("Catalog already exists, skipping catalog seed.");
    return;
  }

  // 8 Main Categories
  const cats = [
    {
      name: "Birthday Card",
      slug: "birthday-card",
      description: "Custom birthday invitation cards & celebration greetings for kids and milestone events.",
      image: "/images/seed/birthday-1.jpg",
      sortOrder: 1,
    },
    {
      name: "Flyer",
      slug: "flyer",
      description: "Vibrant full-colour A4/A5 flyers and leaflets for businesses, temple festivals and promotions.",
      image: "/images/seed/flyer-1.jpg",
      sortOrder: 2,
    },
    {
      name: "Visiting Card",
      slug: "visiting-card",
      description: "Sharp, durable visiting & business cards with matt, gloss or gold-foil finishes.",
      image: "/images/seed/business-1.jpg",
      sortOrder: 3,
    },
    {
      name: "Arangetram",
      slug: "arangetram",
      description: "Traditional & luxury Arangetram invitation cards and ceremony programmes.",
      image: "/images/seed/wedding-1.jpg",
      sortOrder: 4,
    },
    {
      name: "Banner",
      slug: "banner",
      description: "High-resolution vinyl & event banners for weddings, shops, temples and celebrations.",
      image: "/images/seed/flyer-2.jpg",
      sortOrder: 5,
    },
    {
      name: "Books",
      slug: "books",
      description: "Souvenir books, temple magazines, event booklets & custom Tamil/English book printing.",
      image: "/images/seed/wedding-1-open.jpg",
      sortOrder: 6,
    },
    {
      name: "Kalvettu",
      slug: "kalvettu",
      description: "Respectful Kalvettu, memorial & remembrance cards and commemorative prints.",
      image: "/images/seed/anthiyedy-1.jpg",
      sortOrder: 7,
    },
    {
      name: "Rollup",
      slug: "rollup",
      description: "Portable roll-up standees & display banners for exhibitions, events and storefronts.",
      image: "/images/seed/gallery-1.jpg",
      sortOrder: 8,
    },
  ];

  for (const c of cats) {
    await prisma.category.create({
      data: { ...c, active: true, showOnHome: true },
    });
  }

  await prisma.heroSlide.createMany({
    data: [
      {
        image: "/images/seed/hero-1.jpg",
        kicker: "Your Ideas…",
        title: "Our Print",
        highlight: "Perfection!",
        subtitle: "Premium Printing Solutions for Cards, Flyers, Banners, Books & More",
        buttonText: "Explore Our Products",
        link: "/products",
        sortOrder: 1,
      },
      {
        image: "/images/seed/hero-2.jpg",
        kicker: "Vibrant Offset Printing",
        title: "Flyers &",
        highlight: "Visiting Cards",
        subtitle: "Fast turnaround for businesses, festivals & special promotions",
        buttonText: "Browse Flyers",
        link: "/category/flyer",
        sortOrder: 2,
      },
      {
        image: "/images/seed/hero-3.jpg",
        kicker: "Celebrate Every Occasion",
        title: "Arangetram &",
        highlight: "Birthday Cards",
        subtitle: "Custom Tamil & English ceremony cards, books & event banners",
        buttonText: "View Birthday Cards",
        link: "/category/birthday-card",
        sortOrder: 3,
      },
    ],
  });

  await prisma.offer.create({
    data: {
      title: "Flat 20% OFF on Event Printing",
      subtitle: "Book bulk invitations, flyers or banners and save on your order",
      percent: 20,
      image: "/images/seed/offer-gift.jpg",
      link: "/products",
      active: true,
      sortOrder: 1,
    },
  });

  await prisma.galleryImage.createMany({
    data: [
      { url: "/images/seed/wedding-1.jpg", caption: "Royal Crimson & Gold Foil Wedding Card", sortOrder: 1 },
      { url: "/images/seed/wedding-2.jpg", caption: "Ivory Laser-Cut Gatefold Invitation", sortOrder: 2 },
      { url: "/images/seed/giftbag-1.jpg", caption: "Custom Logo Boutique Gift Bags", sortOrder: 3 },
      { url: "/images/seed/flyer-1.jpg", caption: "Full-Colour Business Flyers", sortOrder: 4 },
      { url: "/images/seed/puberty-1.jpg", caption: "Puberty Ceremony Lotus Card", sortOrder: 5 },
      { url: "/images/seed/gallery-1.jpg", caption: "SEKAR SWISS Offset Printing Press", sortOrder: 6 },
    ],
  });

  console.log("Seeded SEKAR SWISS database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

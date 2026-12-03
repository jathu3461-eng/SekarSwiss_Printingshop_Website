import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin2026@gmail.com").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin2026@";
  const hash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash: hash },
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
    currency: "Rs.",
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

  // Categories
  const inv = await prisma.category.create({
    data: {
      name: "Invitation Cards",
      slug: "invitation-cards",
      description: "Traditional & modern cards for weddings, puberty ceremonies, anthiyedy, birthdays and family events.",
      image: "/images/seed/wedding-1.jpg",
      sortOrder: 1,
      active: true,
      showOnHome: true,
    },
  });
  const flyers = await prisma.category.create({
    data: {
      name: "Flyers",
      slug: "flyers",
      description: "Vibrant full-colour flyers and leaflets for businesses, temple festivals and promotions.",
      image: "/images/seed/flyer-1.jpg",
      sortOrder: 2,
      active: true,
      showOnHome: true,
    },
  });
  const bags = await prisma.category.create({
    data: {
      name: "Gift Bags",
      slug: "gift-bags",
      description: "Custom printed paper and boutique gift bags with your logo or wedding monogram.",
      image: "/images/seed/giftbag-1.jpg",
      sortOrder: 3,
      active: true,
      showOnHome: true,
    },
  });
  const bcards = await prisma.category.create({
    data: {
      name: "Business Cards",
      slug: "business-cards",
      description: "Sharp, durable business cards with matt, gloss or gold-foil finishes.",
      image: "/images/seed/business-1.jpg",
      sortOrder: 4,
      active: true,
      showOnHome: true,
    },
  });
  const stickers = await prisma.category.create({
    data: {
      name: "Stickers",
      slug: "stickers",
      description: "Custom round, square and die-cut stickers for packaging, thank-you notes and events.",
      image: "/images/seed/sticker-1.jpg",
      sortOrder: 5,
      active: true,
      showOnHome: true,
    },
  });

  // Subcategories for Invitation Cards
  const subData = [
    { name: "Wedding Invitation Cards", slug: "wedding", image: "/images/seed/wedding-1.jpg", description: "Royal Tamil, Hindu, Christian & modern wedding invitation designs." },
    { name: "Puberty Ceremony Invitations", slug: "puberty", image: "/images/seed/puberty-1.jpg", description: "Graceful floral & traditional puberty (Saamathiya) invitation cards." },
    { name: "Anthiyedy Ceremony Invitations", slug: "anthiyedy", image: "/images/seed/anthiyedy-1.jpg", description: "Respectful remembrance & Anthiyedy ceremony invitation cards." },
    { name: "Birthday Invitations", slug: "birthday", image: "/images/seed/birthday-1.jpg", description: "Fun and colourful invitations for kids and milestone birthdays." },
    { name: "Engagement Invitations", slug: "engagement", image: "/images/seed/wedding-2.jpg", description: "Elegant engagement & nichayathartham cards." },
    { name: "Anniversary & Custom Invitations", slug: "custom", image: "/images/seed/wedding-3.jpg", description: "House warming, anniversary & bespoke invitation cards." },
  ];
  const subs: Record<string, string> = {};
  for (let i = 0; i < subData.length; i++) {
    const s = await prisma.subcategory.create({
      data: { categoryId: inv.id, ...subData[i], sortOrder: i + 1 },
    });
    subs[s.slug] = s.id;
  }

  // Subcategories for Flyers & Gift Bags
  const flyerBiz = await prisma.subcategory.create({
    data: { categoryId: flyers.id, name: "Business & Promo Flyers", slug: "business-flyers", image: "/images/seed/flyer-1.jpg", sortOrder: 1 },
  });
  const flyerFest = await prisma.subcategory.create({
    data: { categoryId: flyers.id, name: "Temple & Event Flyers", slug: "event-flyers", image: "/images/seed/flyer-2.jpg", sortOrder: 2 },
  });
  const bagWed = await prisma.subcategory.create({
    data: { categoryId: bags.id, name: "Wedding & Ceremony Bags", slug: "wedding-bags", image: "/images/seed/giftbag-2.jpg", sortOrder: 1 },
  });
  const bagLogo = await prisma.subcategory.create({
    data: { categoryId: bags.id, name: "Custom Logo Bags", slug: "custom-logo-bags", image: "/images/seed/giftbag-1.jpg", sortOrder: 2 },
  });

  const paperOpt = JSON.stringify([
    { name: "Paper Finish", values: ["350gsm Matt", "350gsm Glossy", "Textured Ivory"] },
    { name: "Language", values: ["Tamil", "English", "Tamil + English"] },
  ]);

  const products = [
    {
      code: "SS-P-0001",
      name: "Royal Crimson & Gold Wedding Card",
      slug: "royal-crimson-gold-wedding-card",
      categoryId: inv.id,
      subcategoryId: subs.wedding,
      shortDescription: "Classic red & gold foil mandala wedding card with matching envelope.",
      description: "Our signature Tamil wedding invitation card printed on heavyweight 350gsm art board with raised gold foil stamping, matching red envelope and gold seal. Customisable in Tamil, English or both.",
      price: 85,
      priceType: "FROM",
      priceUnit: "per card",
      minQty: 50,
      stockMode: "MADE_TO_ORDER",
      stockQty: 500,
      featured: true,
      options: paperOpt,
      images: [
        { url: "/images/seed/wedding-1.jpg", alt: "Front view", isMain: true, sortOrder: 1 },
        { url: "/images/seed/wedding-1-open.jpg", alt: "Inside spread", isMain: false, sortOrder: 2 },
        { url: "/images/seed/wedding-1-envelope.jpg", alt: "Matching envelope", isMain: false, sortOrder: 3 },
      ],
    },
    {
      code: "SS-P-0002",
      name: "Ivory Laser-Cut Floral Gatefold Card",
      slug: "ivory-laser-cut-floral-gatefold",
      categoryId: inv.id,
      subcategoryId: subs.wedding,
      shortDescription: "Delicate laser-cut floral jacket over warm ivory pearl insert.",
      description: "Precision laser-cut gatefold invitation with an inner pearl-ivory insert and satin ribbon tie. Ideal for weddings and engagements.",
      price: 120,
      priceType: "FROM",
      priceUnit: "per card",
      minQty: 50,
      stockMode: "MADE_TO_ORDER",
      stockQty: 300,
      featured: true,
      options: paperOpt,
      images: [
        { url: "/images/seed/wedding-2.jpg", alt: "Laser-cut front", isMain: true, sortOrder: 1 },
        { url: "/images/seed/wedding-1-open.jpg", alt: "Inside view", isMain: false, sortOrder: 2 },
      ],
    },
    {
      code: "SS-P-0003",
      name: "Maroon Velvet Box Wedding Invitation",
      slug: "maroon-velvet-box-wedding-invitation",
      categoryId: inv.id,
      subcategoryId: subs.wedding,
      shortDescription: "Luxury rigid box-style wedding invite with traditional Kalash foil motif.",
      description: "Premium boxed wedding invitation crafted with maroon velvet-finish board, embossed gold Kalash artwork and multiple insert sheets.",
      price: 220,
      priceType: "FROM",
      priceUnit: "per card",
      minQty: 50,
      stockMode: "MADE_TO_ORDER",
      stockQty: 200,
      featured: true,
      options: paperOpt,
      images: [
        { url: "/images/seed/wedding-3.jpg", alt: "Velvet box card", isMain: true, sortOrder: 1 },
        { url: "/images/seed/wedding-1-envelope.jpg", alt: "Envelope detail", isMain: false, sortOrder: 2 },
      ],
    },
    {
      code: "SS-P-0004",
      name: "Lotus Gold Puberty Ceremony Card",
      slug: "lotus-gold-puberty-ceremony-card",
      categoryId: inv.id,
      subcategoryId: subs.puberty,
      shortDescription: "Pastel pink and gold traditional puberty ceremony invitation.",
      description: "Designed especially for puberty (Saamathiya) celebrations with auspicious lotus & floral borders and gold-foil highlights.",
      price: 65,
      priceType: "FROM",
      priceUnit: "per card",
      minQty: 50,
      stockMode: "MADE_TO_ORDER",
      stockQty: 400,
      featured: true,
      options: paperOpt,
      images: [{ url: "/images/seed/puberty-1.jpg", alt: "Puberty card", isMain: true, sortOrder: 1 }],
    },
    {
      code: "SS-P-0005",
      name: "Graceful Vilakku Anthiyedy Card",
      slug: "graceful-vilakku-anthiyedy-card",
      categoryId: inv.id,
      subcategoryId: subs.anthiyedy,
      shortDescription: "Simple, dignified memorial & Anthiyedy invitation with traditional lamp motif.",
      description: "Printed on soft matte white card with respectful typography and quick turnaround for Anthiyedy and remembrance ceremonies.",
      price: 35,
      priceType: "FROM",
      priceUnit: "per card",
      minQty: 50,
      stockMode: "MADE_TO_ORDER",
      stockQty: 500,
      featured: false,
      options: JSON.stringify([{ name: "Language", values: ["Tamil", "English", "Tamil + English"] }]),
      images: [{ url: "/images/seed/anthiyedy-1.jpg", alt: "Anthiyedy card", isMain: true, sortOrder: 1 }],
    },
    {
      code: "SS-P-0006",
      name: "Festive Balloon Birthday Card",
      slug: "festive-balloon-birthday-card",
      categoryId: inv.id,
      subcategoryId: subs.birthday,
      shortDescription: "Bright colourful birthday invitation card for kids & family parties.",
      description: "Vibrant full-colour birthday invitation printed on thick 300gsm glossy card with matching white envelope.",
      price: 40,
      priceType: "FROM",
      priceUnit: "per card",
      minQty: 25,
      stockMode: "MADE_TO_ORDER",
      stockQty: 300,
      featured: false,
      options: paperOpt,
      images: [{ url: "/images/seed/birthday-1.jpg", alt: "Birthday card", isMain: true, sortOrder: 1 }],
    },
    {
      code: "SS-P-0007",
      name: "A5 Glossy Business Promo Flyers",
      slug: "a5-glossy-business-promo-flyers",
      categoryId: flyers.id,
      subcategoryId: flyerBiz.id,
      shortDescription: "Double-sided full-colour A5 flyers on 170gsm gloss art paper.",
      description: "Crisp offset-printed A5 promotional flyers for shops, restaurants and grand openings. Design assistance available.",
      price: 10,
      priceType: "FROM",
      priceUnit: "per flyer",
      minQty: 250,
      stockMode: "MADE_TO_ORDER",
      stockQty: 1000,
      featured: true,
      options: JSON.stringify([{ name: "Size", values: ["A5", "A4", "DL"] }]),
      images: [{ url: "/images/seed/flyer-1.jpg", alt: "Business flyer", isMain: true, sortOrder: 1 }],
    },
    {
      code: "SS-P-0008",
      name: "Temple Festival & Event Flyers",
      slug: "temple-festival-event-flyers",
      categoryId: flyers.id,
      subcategoryId: flyerFest.id,
      shortDescription: "Traditional & vibrant event flyers in Tamil and English.",
      description: "High-visibility flyers and notice sheets for temple festivals, cultural shows and community events.",
      price: 12,
      priceType: "FROM",
      priceUnit: "per flyer",
      minQty: 250,
      stockMode: "MADE_TO_ORDER",
      stockQty: 1000,
      featured: false,
      options: JSON.stringify([{ name: "Size", values: ["A5", "A4"] }]),
      images: [{ url: "/images/seed/flyer-2.jpg", alt: "Event flyer", isMain: true, sortOrder: 1 }],
    },
    {
      code: "SS-P-0009",
      name: "Crimson Boutique Logo Gift Bag",
      slug: "crimson-boutique-logo-gift-bag",
      categoryId: bags.id,
      subcategoryId: bagLogo.id,
      shortDescription: "Laminated 250gsm red paper gift bag with cotton rope handles.",
      description: "Strong boutique shopping & gift bag custom printed with your logo and brand colours. Available in medium and large sizes.",
      price: 80,
      priceType: "FROM",
      priceUnit: "per bag",
      minQty: 50,
      stockMode: "MADE_TO_ORDER",
      stockQty: 500,
      featured: true,
      options: JSON.stringify([{ name: "Bag Size", values: ["Small", "Medium", "Large"] }]),
      images: [
        { url: "/images/seed/giftbag-1.jpg", alt: "Red gift bag", isMain: true, sortOrder: 1 },
        { url: "/images/seed/giftbag-2.jpg", alt: "White & gold bag", isMain: false, sortOrder: 2 },
      ],
    },
    {
      code: "SS-P-0010",
      name: "White & Gold Wedding Gift Bag",
      slug: "white-gold-wedding-gift-bag",
      categoryId: bags.id,
      subcategoryId: bagWed.id,
      shortDescription: "Elegant white gift bags printed with couple names & gold border.",
      description: "Ideal for wedding thamboolam, sweets and return gifts. Customised with couple initials and wedding date.",
      price: 95,
      priceType: "FROM",
      priceUnit: "per bag",
      minQty: 50,
      stockMode: "MADE_TO_ORDER",
      stockQty: 500,
      featured: false,
      options: JSON.stringify([{ name: "Bag Size", values: ["Medium", "Large"] }]),
      images: [{ url: "/images/seed/giftbag-2.jpg", alt: "Wedding gift bag", isMain: true, sortOrder: 1 }],
    },
    {
      code: "SS-P-0011",
      name: "Matt Laminated Business Cards",
      slug: "matt-laminated-business-cards",
      categoryId: bcards.id,
      subcategoryId: null,
      shortDescription: "350gsm double-sided matt laminated business cards.",
      description: "Professional business cards with sharp text, rich colours and silky matt finish.",
      price: 15,
      priceType: "FROM",
      priceUnit: "per card",
      minQty: 100,
      stockMode: "MADE_TO_ORDER",
      stockQty: 1000,
      featured: true,
      options: JSON.stringify([{ name: "Finish", values: ["Matt", "Glossy", "Spot UV"] }]),
      images: [{ url: "/images/seed/business-1.jpg", alt: "Business cards", isMain: true, sortOrder: 1 }],
    },
    {
      code: "SS-P-0012",
      name: "Round Thank-You & Event Stickers",
      slug: "round-thank-you-event-stickers",
      categoryId: stickers.id,
      subcategoryId: null,
      shortDescription: "Custom round glossy stickers for sweet boxes, bags & envelopes.",
      description: "Peel-and-stick waterproof vinyl or paper stickers printed with your custom text, names or logo.",
      price: 5,
      priceType: "FROM",
      priceUnit: "per sticker",
      minQty: 100,
      stockMode: "MADE_TO_ORDER",
      stockQty: 2000,
      featured: true,
      options: JSON.stringify([{ name: "Diameter", values: ["3.5 cm", "5 cm", "7 cm"] }]),
      images: [{ url: "/images/seed/sticker-1.jpg", alt: "Custom stickers", isMain: true, sortOrder: 1 }],
    },
  ];

  for (let i = 0; i < products.length; i++) {
    const { images, ...rest } = products[i];
    await prisma.product.create({
      data: {
        ...rest,
        sortOrder: i + 1,
        images: { create: images },
      },
    });
  }

  await prisma.heroSlide.createMany({
    data: [
      {
        image: "/images/seed/hero-1.jpg",
        kicker: "Your Ideas…",
        title: "Our Print",
        highlight: "Perfection!",
        subtitle: "Premium Printing Solutions for Cards, Flyers, Gifts & More",
        buttonText: "Explore Our Products",
        link: "/products",
        sortOrder: 1,
      },
      {
        image: "/images/seed/hero-2.jpg",
        kicker: "Vibrant Offset Printing",
        title: "Flyers &",
        highlight: "Brochures",
        subtitle: "Fast turnaround for businesses, festivals & special promotions",
        buttonText: "Browse Flyers",
        link: "/category/flyers",
        sortOrder: 2,
      },
      {
        image: "/images/seed/hero-3.jpg",
        kicker: "Celebrate Every Occasion",
        title: "Gift Bags &",
        highlight: "Custom Favours",
        subtitle: "Personalised bags & packaging printed with your family or brand logo",
        buttonText: "View Gift Bags",
        link: "/category/gift-bags",
        sortOrder: 3,
      },
    ],
  });

  await prisma.offer.create({
    data: {
      title: "Flat 20% OFF on Wedding Packages",
      subtitle: "Book 200+ wedding invitation cards & get 20% off matching gift bags",
      percent: 20,
      image: "/images/seed/offer-gift.jpg",
      link: "/category/invitation-cards/wedding",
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

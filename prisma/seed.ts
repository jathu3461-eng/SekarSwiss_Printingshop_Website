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
    email: "sekarswiss@gmail.com",
    orderEmail: "jathuthana76@gmail.com",
    address: "Route de Bâle 87, 2800 Delémont, Switzerland",
    mapEmbed: "https://www.google.com/maps?q=Route+de+B%C3%A2le+87,+2800+Del%C3%A9mont,+Switzerland&output=embed",
    website: "www.sekarswiss.ch",
    currency: "CHF",
    deliveryNote: "Fast Delivery",
    openingHours: "Mon – Sat: 9:00 AM – 7:00 PM",
    bankHolder: "Sekar Offset Printers (P) Ltd",
    bankName: "Banque Cantonale du Jura",
    bankBranch: "2350 Saignelegier, Switzerland",
    bankAccount: "16 550.339.4.85",
    bankSwift: "BCJUCH 22",
    bankIban: "CH67 0078 9016 5503 39 485",
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  await prisma.setting.updateMany({
    where: { key: "email", value: "sekarswiss.ch@gmail.com" },
    data: { value: "sekarswiss@gmail.com" },
  });
  await prisma.setting.updateMany({
    where: { key: "address", value: { in: ["Switzerland", "2350 Saignelegier, Switzerland"] } },
    data: { value: "Route de Bâle 87, 2800 Delémont, Switzerland" },
  });
  await prisma.setting.updateMany({
    where: { key: "mapEmbed", value: "" },
    data: { value: "https://www.google.com/maps?q=Route+de+B%C3%A2le+87,+2800+Del%C3%A9mont,+Switzerland&output=embed" },
  });

  // Only seed initial catalog if empty so admin edits are never wiped
  if ((await prisma.category.count()) === 0) {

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

  console.log("Seeded initial SEKAR SWISS catalog.");
  }

  await seedBirthdayCards();
  await seedFlyers();
  await seedVisitingCards();
  await seedArangetram();
  await seedBanners();
  await seedBooks();
  await seedKalvettu();
  await seedRollups();
  await seedGiftBags();
  await seedWeddingInvitations();
  await seedPubertyCeremony();
  await seedGalleryFromProducts();
}

async function seedBirthdayCards() {
  const bdayCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "birthday-card" }, { name: "Birthday Card" }] },
  });
  if (!bdayCat) return;

  if (!bdayCat.image || bdayCat.image.includes("placeholder")) {
    await prisma.category.update({
      where: { id: bdayCat.id },
      data: { image: "/images/birthday/bday-01.jpg" },
    });
  }

  const options = JSON.stringify([
    { name: "Paper Finish", values: ["350gsm Matt", "350gsm Glossy", "Silk Laminated"] },
    { name: "Language", values: ["Tamil", "English", "Tamil + English"] },
  ]);

  const designs = [
    {
      code: "SS-BD-001",
      name: "Blue Bird & Balloons Birthday Card",
      slug: "blue-bird-balloons-birthday-card",
      shortDescription: "Cute blue bird carrying an envelope with colourful balloons.",
      image: "/images/birthday/bday-01.jpg",
    },
    {
      code: "SS-BD-002",
      name: "Minions & Football 10th Birthday Card",
      slug: "minions-football-10th-birthday-card",
      shortDescription: "Fun yellow Minions & cake theme ideal for 10th birthday celebrations.",
      image: "/images/birthday/bday-02.jpg",
    },
    {
      code: "SS-BD-003",
      name: "Mickey Mouse 1st Birthday Card",
      slug: "mickey-mouse-1st-birthday-card",
      shortDescription: "Classic blue & gold Mickey Mouse first birthday invitation card.",
      image: "/images/birthday/bday-03.jpg",
    },
    {
      code: "SS-BD-004",
      name: "Pink Balloons & Gifts Birthday Card",
      slug: "pink-balloons-gifts-birthday-card",
      shortDescription: "Vibrant pink floral lace & gift box birthday invitation in Tamil.",
      image: "/images/birthday/bday-04.jpg",
    },
    {
      code: "SS-BD-005",
      name: "Blue Football & Confetti 18th Birthday Card",
      slug: "blue-football-confetti-18th-birthday-card",
      shortDescription: "Sporty blue confetti & football design for 18th birthday parties.",
      image: "/images/birthday/bday-05.jpg",
    },
    {
      code: "SS-BD-006",
      name: "Sky Blue Cake & Party Hats 1st Birthday Card",
      slug: "sky-blue-cake-hats-1st-birthday-card",
      shortDescription: "Cheerful sky-blue cake, candle & party hats 1st birthday card.",
      image: "/images/birthday/bday-06.jpg",
    },
    {
      code: "SS-BD-007",
      name: "Luxury White Sports Car 18th Birthday Card",
      slug: "luxury-white-sports-car-18th-birthday-card",
      shortDescription: "Modern blue & silver luxury sports car 18th birthday invitation.",
      image: "/images/birthday/bday-07.jpg",
    },
    {
      code: "SS-BD-008",
      name: "Custom Photo & Piano Balloons Birthday Card",
      slug: "custom-photo-piano-balloons-birthday-card",
      shortDescription: "Personalised photo birthday invitation with piano keys & balloons.",
      image: "/images/birthday/bday-08.jpg",
    },
    {
      code: "SS-BD-009",
      name: "Green Football Field 18th Birthday Card",
      slug: "green-football-field-18th-birthday-card",
      shortDescription: "Fresh green football pitch & stars 18th birthday invitation.",
      image: "/images/birthday/bday-09.jpg",
    },
    {
      code: "SS-BD-010",
      name: "Sky Clouds & Balloons 10th Birthday Card",
      slug: "sky-clouds-balloons-10th-birthday-card",
      shortDescription: "Bright clouds, confetti & colourful balloons 10th birthday invite.",
      image: "/images/birthday/bday-10.jpg",
    },
    {
      code: "SS-BD-011",
      name: "Guitar & Piano Music Birthday Card",
      slug: "guitar-piano-music-birthday-card",
      shortDescription: "Musical guitar, piano & notes theme birthday invitation card.",
      image: "/images/birthday/bday-11.jpg",
    },
    {
      code: "SS-BD-012",
      name: "Purple Cake & Football Birthday Card",
      slug: "purple-cake-football-birthday-card",
      shortDescription: "Purple celebration cake, gifts & football birthday invitation.",
      image: "/images/birthday/bday-12.jpg",
    },
    {
      code: "SS-BD-013",
      name: "Custom Photo & Balloons 18th Birthday Card",
      slug: "custom-photo-balloons-18th-birthday-card",
      shortDescription: "Custom child/teen photo birthday invitation with balloons & cake.",
      image: "/images/birthday/bday-13.jpg",
    },
    {
      code: "SS-BD-014",
      name: "Blue Sports Car & Balloons 10th Birthday Card",
      slug: "blue-sports-car-balloons-10th-birthday-card",
      shortDescription: "Blue Mercedes sports car & birthday cake 10th birthday card.",
      image: "/images/birthday/bday-14.jpg",
    },
    {
      code: "SS-BD-015",
      name: "Purple-Blue Piano & Balloons 18th Birthday Card",
      slug: "purple-blue-piano-balloons-18th-birthday-card",
      shortDescription: "Elegant purple-blue piano wave & balloons 18th birthday card.",
      image: "/images/birthday/bday-15.jpg",
    },
    {
      code: "SS-BD-016",
      name: "Purple & Turquoise Balloons 9th Birthday Card",
      slug: "purple-turquoise-balloons-9th-birthday-card",
      shortDescription: "Vibrant purple & turquoise balloons with 3-tier birthday cake design.",
      image: "/images/birthday/bday-16.jpg",
    },
    {
      code: "SS-BD-017",
      name: "Golden Yellow Baby Photo 1st Birthday Card",
      slug: "golden-yellow-baby-photo-1st-birthday-card",
      shortDescription: "Bright golden yellow 1st birthday card with custom baby photo & cake.",
      image: "/images/birthday/bday-17.jpg",
    },
    {
      code: "SS-BD-018",
      name: "Portrait Sky Blue Balloons 18th Birthday Card",
      slug: "portrait-sky-blue-balloons-18th-birthday-card",
      shortDescription: "Vertical sky-blue balloons & festive confetti 18th birthday card.",
      image: "/images/birthday/bday-18.jpg",
    },
    {
      code: "SS-BD-019",
      name: "Aqua & Pink Football Balloons 18th Birthday Card",
      slug: "aqua-pink-football-balloons-18th-birthday-card",
      shortDescription: "Fresh aqua & pink balloons with football theme 18th birthday card.",
      image: "/images/birthday/bday-19.jpg",
    },
    {
      code: "SS-BD-020",
      name: "Blue 3-Tier Cake Multi-Photo Birthday Card",
      slug: "blue-3-tier-cake-multi-photo-birthday-card",
      shortDescription: "Custom 3-photo birthday cake card ideal for siblings or milestone ages.",
      image: "/images/birthday/bday-20.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: bdayCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Custom printed by SEKAR SWISS on premium 350gsm card board with Tamil, English, or bilingual wording and personalised photos/details.`,
        price: 2.5,
        priceType: "FROM",
        priceUnit: "per card",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 500,
        published: true,
        available: true,
        featured: i < 4,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedFlyers() {
  const flyerCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "flyer" }, { name: "Flyer" }] },
  });
  if (!flyerCat) return;

  if (!flyerCat.image || flyerCat.image.includes("placeholder") || flyerCat.image.includes("/images/seed/")) {
    await prisma.category.update({
      where: { id: flyerCat.id },
      data: { image: "/images/flyers/flyer-01.jpg" },
    });
  }

  const options = JSON.stringify([
    { name: "Size", values: ["A5 (148 × 210 mm)", "A4 (210 × 297 mm)", "DL (99 × 210 mm)"] },
    { name: "Paper Finish", values: ["170gsm Glossy", "170gsm Matt", "250gsm Art Board"] },
  ]);

  const designs = [
    {
      code: "SS-FL-001",
      name: "Generali Insurance Services Flyer",
      slug: "generali-insurance-services-flyer",
      shortDescription: "Blue Tamil & German insurance promotional flyer design.",
      image: "/images/flyers/flyer-01.jpg",
    },
    {
      code: "SS-FL-002",
      name: "V.S.K Motors Car Garage & VIP Card Flyer",
      slug: "vsk-motors-car-garage-vip-card-flyer",
      shortDescription: "Green & red German auto service and spring offer promotional flyer.",
      image: "/images/flyers/flyer-02.jpg",
    },
    {
      code: "SS-FL-003",
      name: "Jeevan Textiles Fashion & Saree Shop Flyer",
      slug: "jeevan-textiles-fashion-saree-shop-flyer",
      shortDescription: "Colourful Tamil boutique, saree shop & tailoring grand opening flyer.",
      image: "/images/flyers/flyer-03.jpg",
    },
    {
      code: "SS-FL-004",
      name: "Crystal Creations Wedding Stage Decor Flyer",
      slug: "crystal-creations-wedding-stage-decor-flyer",
      shortDescription: "Purple & gold Tamil wedding stage decoration and catering flyer.",
      image: "/images/flyers/flyer-04.jpg",
    },
    {
      code: "SS-FL-005",
      name: "Swiss Iniya Geetham Music Concert Flyer",
      slug: "swiss-iniya-geetham-music-concert-flyer",
      shortDescription: "Vibrant purple live Tamil musical evening and concert event flyer.",
      image: "/images/flyers/flyer-05.jpg",
    },
    {
      code: "SS-FL-006",
      name: "Amudhamalai Cultural Dance Show Flyer",
      slug: "amudhamalai-cultural-dance-show-flyer",
      shortDescription: "Black & gold Tamil cultural dance and stage performance flyer.",
      image: "/images/flyers/flyer-06.jpg",
    },
    {
      code: "SS-FL-007",
      name: "Pretty Swiss LED Board Product Flyer",
      slug: "pretty-swiss-led-board-product-flyer",
      shortDescription: "Pink & cyan German LED display board product promotion flyer.",
      image: "/images/flyers/flyer-07.jpg",
    },
    {
      code: "SS-FL-008",
      name: "Coiffeur Salon Vinoj Barber Shop Flyer",
      slug: "coiffeur-salon-vinoj-barber-shop-flyer",
      shortDescription: "Green & cream Tamil hair salon and barber shop opening flyer.",
      image: "/images/flyers/flyer-08.jpg",
    },
    {
      code: "SS-FL-009",
      name: "Amma's Food Restaurant & Catering Flyer",
      slug: "ammas-food-restaurant-catering-flyer",
      shortDescription: "Gold & maroon Sri Lankan and South Indian restaurant menu flyer.",
      image: "/images/flyers/flyer-09.jpg",
    },
    {
      code: "SS-FL-010",
      name: "Amudhamalai Classical Dance Festival Flyer",
      slug: "amudhamalai-classical-dance-festival-flyer",
      shortDescription: "Vibrant lotus & Bharatanatyam classical dance festival event flyer.",
      image: "/images/flyers/flyer-10.jpg",
    },
    {
      code: "SS-FL-011",
      name: "Ponmaalai Pozhuthu Classical Event Flyer",
      slug: "ponmaalai-pozhuthu-classical-event-flyer",
      shortDescription: "Cream & gold Tamil music and Bharatanatyam programme event flyer.",
      image: "/images/flyers/flyer-11.jpg",
    },
    {
      code: "SS-FL-012",
      name: "Bharatanatyam Dance Exam & Event Flyer",
      slug: "bharatanatyam-dance-exam-event-flyer",
      shortDescription: "Black & gold ornamental Nataraja and classical dance event flyer.",
      image: "/images/flyers/flyer-12.jpg",
    },
    {
      code: "SS-FL-013",
      name: "Spice Inn South Indian Restaurant Flyer",
      slug: "spice-inn-south-indian-restaurant-flyer",
      shortDescription: "Deep green & red South Indian restaurant menu and special offers flyer.",
      image: "/images/flyers/flyer-13.jpg",
    },
    {
      code: "SS-FL-014",
      name: "Restaurant Pasta Rada Food & Curry Flyer",
      slug: "restaurant-pasta-rada-food-curry-flyer",
      shortDescription: "Warm yellow & green Swiss-Tamil restaurant and takeaway promo flyer.",
      image: "/images/flyers/flyer-14.jpg",
    },
    {
      code: "SS-FL-015",
      name: "Herzliche Einladung Dankesfest Event Flyer",
      slug: "herzliche-einladung-dankesfest-event-flyer",
      shortDescription: "Warm gold & maroon German-Tamil thanksgiving festival invitation flyer.",
      image: "/images/flyers/flyer-15.jpg",
    },
    {
      code: "SS-FL-016",
      name: "Gopara Gnanam Textiles & Jewellery Shop Flyer",
      slug: "gopara-gnanam-textiles-jewellery-shop-flyer",
      shortDescription: "Red & blue silk saree and jewellery grand sale promotional flyer.",
      image: "/images/flyers/flyer-16.jpg",
    },
    {
      code: "SS-FL-017",
      name: "Isai Murasu Live Music Concert Flyer",
      slug: "isai-murasu-live-music-concert-flyer",
      shortDescription: "Gold & maroon Tamil live music and dance concert event flyer.",
      image: "/images/flyers/flyer-17.jpg",
    },
    {
      code: "SS-FL-018",
      name: "Mowna Study Center Education & Tuition Flyer",
      slug: "mowna-study-center-education-tuition-flyer",
      shortDescription: "Warm yellow multilingual Tamil, German and English study center flyer.",
      image: "/images/flyers/flyer-18.jpg",
    },
    {
      code: "SS-FL-019",
      name: "Basel Muththamil Vizha Cultural Festival Flyer",
      slug: "basel-muththamil-vizha-cultural-festival-flyer",
      shortDescription: "Gold & olive green Tamil classical music and dance festival flyer.",
      image: "/images/flyers/flyer-19.jpg",
    },
    {
      code: "SS-FL-020",
      name: "Tamil Seminar & Book Launch Event Flyer",
      slug: "tamil-seminar-book-launch-event-flyer",
      shortDescription: "Bright orange & yellow Tamil seminar and book release event flyer.",
      image: "/images/flyers/flyer-20.jpg",
    },
    {
      code: "SS-FL-021",
      name: "Party Service Jura Catering & Food Flyer",
      slug: "party-service-jura-catering-food-flyer",
      shortDescription: "Banana-leaf green & red Tamil event catering and food service flyer.",
      image: "/images/flyers/flyer-21.jpg",
    },
    {
      code: "SS-FL-022",
      name: "Restaurant Pasta Rada Italian & Takeaway Flyer",
      slug: "restaurant-pasta-rada-italian-takeaway-flyer",
      shortDescription: "Lime green & cream German pasta restaurant and takeaway promo flyer.",
      image: "/images/flyers/flyer-22.jpg",
    },
    {
      code: "SS-FL-023",
      name: "Poonakari Makkal Ondru Koodal Cultural Flyer",
      slug: "poonakari-makkal-ondru-koodal-cultural-flyer",
      shortDescription: "Vibrant yellow & green Swiss Tamil community gathering and arts flyer.",
      image: "/images/flyers/flyer-23.jpg",
    },
    {
      code: "SS-FL-024",
      name: "Rheintal Tamil Mandram Cultural Event Flyer",
      slug: "rheintal-tamil-mandram-cultural-event-flyer",
      shortDescription: "Sky blue & maroon Swiss Tamil cultural programme and concert flyer.",
      image: "/images/flyers/flyer-24.jpg",
    },
    {
      code: "SS-FL-025",
      name: "StaR-Impex Asian & Afro Grocery Wholesale Flyer",
      slug: "star-impex-asian-afro-grocery-wholesale-flyer",
      shortDescription: "Blue & red fresh vegetables, seafood and Asian supermarket flyer.",
      image: "/images/flyers/flyer-25.jpg",
    },
    {
      code: "SS-FL-026",
      name: "Suvai Aruvi Catering & Restaurant Flyer",
      slug: "suvai-aruvi-catering-restaurant-flyer",
      shortDescription: "Royal maroon & dark green Tamil wedding and event catering flyer.",
      image: "/images/flyers/flyer-26.jpg",
    },
    {
      code: "SS-FL-027",
      name: "Thasha Party Services Wedding & Event Flyer",
      slug: "thasha-party-services-wedding-event-flyer",
      shortDescription: "Floral gold & purple Tamil wedding stage, makeup and event services flyer.",
      image: "/images/flyers/flyer-27.jpg",
    },
    {
      code: "SS-FL-028",
      name: "Ticino Tamil Kalai Maalai Cultural Event Flyer",
      slug: "ticino-tamil-kalai-maalai-cultural-event-flyer",
      shortDescription: "Royal blue, pink & yellow Swiss-Italian Tamil arts evening flyer.",
      image: "/images/flyers/flyer-28.jpg",
    },
    {
      code: "SS-FL-029",
      name: "TKS Best Foods Supermarket & Grocery Flyer",
      slug: "tks-best-foods-supermarket-grocery-flyer",
      shortDescription: "Navy blue & white Asian grocery store and fresh produce flyer.",
      image: "/images/flyers/flyer-29.jpg",
    },
    {
      code: "SS-FL-030",
      name: "TMS Raakas Creations Event Management Flyer",
      slug: "tms-raakas-creations-event-management-flyer",
      shortDescription: "Purple & gold wedding decor, photo, video and event services flyer.",
      image: "/images/flyers/flyer-30.jpg",
    },
    {
      code: "SS-FL-031",
      name: "Kaithady Sangamam Cultural Reunion Flyer",
      slug: "kaithady-sangamam-cultural-reunion-flyer",
      shortDescription: "Fresh green & gold Swiss Tamil cultural reunion and dance event flyer.",
      image: "/images/flyers/flyer-31.jpg",
    },
    {
      code: "SS-FL-032",
      name: "Tamil Union Jura Sports Day & Summer Meet Flyer",
      slug: "tamil-union-jura-sports-day-summer-meet-flyer",
      shortDescription: "Warm yellow & green Tamil traditional sports festival and summer meet flyer.",
      image: "/images/flyers/flyer-32.jpg",
    },
    {
      code: "SS-FL-033",
      name: "Tamil Union Jura Kalaivizha Cultural Flyer",
      slug: "tamil-union-jura-kalaivizha-cultural-flyer",
      shortDescription: "Crimson & gold Tamil community arts and dance festival event flyer.",
      image: "/images/flyers/flyer-33.jpg",
    },
    {
      code: "SS-FL-034",
      name: "Musical Kings Natchathira Maalai Concert Flyer",
      slug: "musical-kings-natchathira-maalai-concert-flyer",
      shortDescription: "Vibrant blue & purple mega Tamil live music star night concert flyer.",
      image: "/images/flyers/flyer-34.jpg",
    },
    {
      code: "SS-FL-035",
      name: "Anjal's Reinigungen Cleaning Services Flyer",
      slug: "anjals-reinigungen-cleaning-services-flyer",
      shortDescription: "Clean green & white German residential and office cleaning services flyer.",
      image: "/images/flyers/flyer-35.jpg",
    },
    {
      code: "SS-FL-036",
      name: "Nallur Travels Spain Summer Tour Flyer",
      slug: "nallur-travels-spain-summer-tour-flyer",
      shortDescription: "Turquoise & pink Spain summer holiday tour package promotional flyer.",
      image: "/images/flyers/flyer-36.jpg",
    },
    {
      code: "SS-FL-037",
      name: "Sakthi Vaheeshan Wedding Stage Decor Flyer",
      slug: "sakthi-vaheeshan-wedding-stage-decor-flyer",
      shortDescription: "Green, red & yellow Tamil wedding stage decoration and mandapam flyer.",
      image: "/images/flyers/flyer-37.jpg",
    },
    {
      code: "SS-FL-038",
      name: "Radha Beauty Clinic Model Show Flyer",
      slug: "radha-beauty-clinic-model-show-flyer",
      shortDescription: "Deep purple & pink bridal fashion and beauty clinic model show flyer.",
      image: "/images/flyers/flyer-38.jpg",
    },
    {
      code: "SS-FL-039",
      name: "Yathra Bern Diwali Saree Sale Flyer",
      slug: "yathra-bern-diwali-saree-sale-flyer",
      shortDescription: "Green & yellow Diwali festival saree and boutique discount sale flyer.",
      image: "/images/flyers/flyer-39.jpg",
    },
    {
      code: "SS-FL-040",
      name: "Yathra Bern Christmas & New Year Sale Flyer",
      slug: "yathra-bern-christmas-new-year-sale-flyer",
      shortDescription: "Festive red & gold Christmas and New Year saree clearance sale flyer.",
      image: "/images/flyers/flyer-40.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: flyerCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Custom designed and full-colour offset printed by SEKAR SWISS in Tamil, German, or English on premium glossy or matt art paper.`,
        price: 0.35,
        priceType: "FROM",
        priceUnit: "per flyer",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 2000,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedVisitingCards() {
  const vcCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "visiting-card" }, { name: "Visiting Card" }] },
  });
  if (!vcCat) return;

  if (!vcCat.image || vcCat.image.includes("placeholder") || vcCat.image.includes("/images/seed/")) {
    await prisma.category.update({
      where: { id: vcCat.id },
      data: { image: "/images/visiting-cards/vc-01.jpg" },
    });
  }

  const options = JSON.stringify([
    { name: "Finish", values: ["350gsm Matt Laminated", "350gsm Glossy Laminated", "400gsm Luxury Silk", "Spot UV / Gold Foil"] },
    { name: "Sides", values: ["Single-Sided", "Double-Sided"] },
  ]);

  const designs = [
    {
      code: "SS-VC-001",
      name: "Vakeesan Wedding Service Visiting Card",
      slug: "vakeesan-wedding-service-visiting-card",
      shortDescription: "Cream & maroon wedding decoration photo showcase business card.",
      image: "/images/visiting-cards/vc-01.jpg",
    },
    {
      code: "SS-VC-002",
      name: "V.S.K Motors Automotive Visiting Card",
      slug: "vsk-motors-automotive-visiting-card",
      shortDescription: "Gold & navy blue car garage and auto sales business card.",
      image: "/images/visiting-cards/vc-02.jpg",
    },
    {
      code: "SS-VC-003",
      name: "Alpina Salat Sauce Food Brand Visiting Card",
      slug: "alpina-salat-sauce-food-brand-visiting-card",
      shortDescription: "Vibrant fresh salad and red food brand promotional business card.",
      image: "/images/visiting-cards/vc-03.jpg",
    },
    {
      code: "SS-VC-004",
      name: "Coiffeur Salon Vinoj Barber Visiting Card",
      slug: "coiffeur-salon-vinoj-barber-visiting-card",
      shortDescription: "Clean sky-blue & red bilingual Tamil-German hair salon business card.",
      image: "/images/visiting-cards/vc-04.jpg",
    },
    {
      code: "SS-VC-005",
      name: "Spice Inn Restaurant Visiting Card",
      slug: "spice-inn-restaurant-visiting-card",
      shortDescription: "Deep green & gold Sri Lankan and Indian restaurant business card.",
      image: "/images/visiting-cards/vc-05.jpg",
    },
    {
      code: "SS-VC-006",
      name: "Asian's Food Market Grocery Visiting Card",
      slug: "asians-food-market-grocery-visiting-card",
      shortDescription: "Warm yellow & maroon bilingual Tamil-German Asian supermarket card.",
      image: "/images/visiting-cards/vc-06.jpg",
    },
    {
      code: "SS-VC-007",
      name: "Secret Beauty by Marigona Salon Visiting Card",
      slug: "secret-beauty-by-marigona-salon-visiting-card",
      shortDescription: "Elegant white & gold-bordered classic beauty studio business card.",
      image: "/images/visiting-cards/vc-07.jpg",
    },
    {
      code: "SS-VC-008",
      name: "DJ Mike Party Event Management Visiting Card",
      slug: "dj-mike-party-event-management-visiting-card",
      shortDescription: "Lime green & black DJ and party event management business card.",
      image: "/images/visiting-cards/vc-08.jpg",
    },
    {
      code: "SS-VC-009",
      name: "Onix Fashion Boutique Visiting Card",
      slug: "onix-fashion-boutique-visiting-card",
      shortDescription: "Modern white, magenta & purple fashion boutique visiting card.",
      image: "/images/visiting-cards/vc-09.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: vcCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Custom designed and sharp full-colour printed by SEKAR SWISS on durable 350gsm–400gsm card stock with matt, glossy, or luxury finishes.`,
        price: 45,
        priceType: "FROM",
        priceUnit: "per 250 cards",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 5000,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedArangetram() {
  const arCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "arangetram" }, { name: "Arangetram" }] },
  });
  if (!arCat) return;

  if (!arCat.image || arCat.image.includes("placeholder") || arCat.image.includes("/images/seed/")) {
    await prisma.category.update({
      where: { id: arCat.id },
      data: { image: "/images/arangetram/arangetram-03.jpg" },
    });
  }

  const options = JSON.stringify([
    { name: "Format", values: ["Invitation Card", "Folded Programme Booklet", "Full Souvenir Magazine"] },
    { name: "Paper Finish", values: ["350gsm Silk Laminated", "350gsm Matt Gold Foil", "300gsm Textured Art Card"] },
  ]);

  const designs = [
    {
      code: "SS-AR-001",
      name: "Temple Corridor Bharatanatyam Arangetram Booklet",
      slug: "temple-corridor-bharatanatyam-arangetram-booklet",
      shortDescription: "Warm brown & gold temple pillar Bharatanatyam Arangetram programme cover.",
      image: "/images/arangetram/arangetram-01.jpg",
    },
    {
      code: "SS-AR-002",
      name: "Royal Blue & Peacock Feather Arangetram Card",
      slug: "royal-blue-peacock-feather-arangetram-card",
      shortDescription: "Deep royal blue, gold peacock feathers & Nataraja Arangetram invitation.",
      image: "/images/arangetram/arangetram-02.jpg",
    },
    {
      code: "SS-AR-003",
      name: "Crimson & Gold Nataraja Bharatanatyam Invitation",
      slug: "crimson-gold-nataraja-bharatanatyam-invitation",
      shortDescription: "Traditional maroon & golden paisley border Bharatanatyam ceremony invitation.",
      image: "/images/arangetram/arangetram-03.jpg",
    },
    {
      code: "SS-AR-004",
      name: "Saffron Temple Veena Arangetram Invitation",
      slug: "saffron-temple-veena-arangetram-invitation",
      shortDescription: "Warm saffron-orange temple corridor Veena Arangetram invitation card.",
      image: "/images/arangetram/arangetram-04.jpg",
    },
    {
      code: "SS-AR-005",
      name: "Royal Blue Gopuram Violin Arangetram Card",
      slug: "royal-blue-gopuram-violin-arangetram-card",
      shortDescription: "Serene blue temple gopuram & Lord Ganesha Violin Arangetram invitation.",
      image: "/images/arangetram/arangetram-05.jpg",
    },
    {
      code: "SS-AR-006",
      name: "Black & Gold Floral Border Arangetram Card",
      slug: "black-gold-floral-border-arangetram-card",
      shortDescription: "Luxury dark olive & gold ornamental Nataraja Bharatanatyam invitation.",
      image: "/images/arangetram/arangetram-06.jpg",
    },
    {
      code: "SS-AR-007",
      name: "Nallur Temple Miruthangam Arangetram Card",
      slug: "nallur-temple-miruthangam-arangetram-card",
      shortDescription: "Warm orange & maroon temple backdrop Miruthangam Arangetram invitation.",
      image: "/images/arangetram/arangetram-07.jpg",
    },
    {
      code: "SS-AR-008",
      name: "Saffron Temple Vocal Arangetram Card",
      slug: "saffron-temple-vocal-arangetram-card",
      shortDescription: "Vibrant saffron & gold temple lamp Carnatic vocal (Vaipattu) Arangetram card.",
      image: "/images/arangetram/arangetram-08.jpg",
    },
    {
      code: "SS-AR-009",
      name: "Golden Yellow Nataraja Bharatanatyam Card",
      slug: "golden-yellow-nataraja-bharatanatyam-card",
      shortDescription: "Bright golden yellow & purple temple Bharatanatyam Arangetram invitation.",
      image: "/images/arangetram/arangetram-09.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: arCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Custom designed and printed by SEKAR SWISS with your artist photos, Tamil & English programme wording, and luxury laminated or gold-foil finishes.`,
        price: 3.5,
        priceType: "FROM",
        priceUnit: "per card",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 500,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedBanners() {
  const bnCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "banner" }, { name: "Banner" }] },
  });
  if (!bnCat) return;

  if (!bnCat.image || bnCat.image.includes("placeholder") || bnCat.image.includes("/images/seed/")) {
    await prisma.category.update({
      where: { id: bnCat.id },
      data: { image: "/images/banners/banner-01.jpg" },
    });
  }

  const options = JSON.stringify([
    { name: "Material", values: ["510gsm Frontlit PVC Vinyl", "Mesh Wind-Proof Banner", "Rigid Alu-Dibond Signboard"] },
    { name: "Finishing", values: ["Hemmed with Eyelets", "Pole Pockets", "Cut to Size"] },
  ]);

  const designs = [
    {
      code: "SS-BN-001",
      name: "Thanuja's Indian & Sri Lankan Restaurant Banner",
      slug: "thanujas-indian-sri-lankan-restaurant-banner",
      shortDescription: "Golden yellow & red restaurant storefront menu and drinks vinyl banner.",
      image: "/images/banners/banner-01.jpg",
    },
    {
      code: "SS-BN-002",
      name: "Spicy Basel Restaurant Storefront Banner",
      slug: "spicy-basel-restaurant-storefront-banner",
      shortDescription: "Deep green & red multilingual Tamil, German, French and English restaurant banner.",
      image: "/images/banners/banner-02.jpg",
    },
    {
      code: "SS-BN-003",
      name: "Aquatherm Heating & Solar Company Banner",
      slug: "aquatherm-heating-solar-company-banner",
      shortDescription: "Clean white & blue corporate heating, plumbing and solar signboard banner.",
      image: "/images/banners/banner-03.jpg",
    },
    {
      code: "SS-BN-004",
      name: "Saigneux Kebab & Pizza Shop Banner",
      slug: "saigneux-kebab-pizza-shop-banner",
      shortDescription: "Bold brown, yellow & green takeaway kebab and pizza storefront banner.",
      image: "/images/banners/banner-04.jpg",
    },
    {
      code: "SS-BN-005",
      name: "Supermarché de Chexbres Supermarket Banner",
      slug: "supermarche-de-chexbres-supermarket-banner",
      shortDescription: "Crisp white & red grocery and supermarket outdoor facade banner.",
      image: "/images/banners/banner-05.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: bnCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Weather-resistant high-resolution outdoor & indoor banner custom designed and printed by SEKAR SWISS in any custom size with reinforced eyelets.`,
        price: 55,
        priceType: "FROM",
        priceUnit: "per banner",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 200,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedBooks() {
  const bkCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "books" }, { name: "Books" }] },
  });
  if (!bkCat) return;

  if (!bkCat.image || bkCat.image.includes("placeholder") || bkCat.image.includes("/images/seed/")) {
    await prisma.category.update({
      where: { id: bkCat.id },
      data: { image: "/images/books/book-01.jpg" },
    });
  }

  const options = JSON.stringify([
    { name: "Binding", values: ["Perfect Bound (Softcover)", "Saddle-Stitched Booklet", "Hardcover Case Bound"] },
    { name: "Size", values: ["A4 (210 × 297 mm)", "A5 (148 × 210 mm)", "B5 Custom"] },
  ]);

  const designs = [
    {
      code: "SS-BK-001",
      name: "Neuchâtel Tamil School 15th Anniversary Souvenir Book",
      slug: "neuchatel-tamil-school-15th-anniversary-souvenir-book",
      shortDescription: "Golden Thiruvalluvar & Swiss Alps Tamil Education Service anniversary souvenir book.",
      image: "/images/books/book-01.jpg",
    },
    {
      code: "SS-BK-002",
      name: "Lenzburg Tamil School 10th Anniversary Magazine",
      slug: "lenzburg-tamil-school-10th-anniversary-magazine",
      shortDescription: "Bright yellow, orange & red Tamil school 10th anniversary special magazine.",
      image: "/images/books/book-02.jpg",
    },
    {
      code: "SS-BK-003",
      name: "IITA Fine Arts Syllabus Book",
      slug: "iita-fine-arts-syllabus-book",
      shortDescription: "Saffron orange Carnatic music, Miruthangam & Bharatanatyam official syllabus book.",
      image: "/images/books/book-03.jpg",
    },
    {
      code: "SS-BK-004",
      name: "Muththamil Vizha Special Souvenir Book",
      slug: "muththamil-vizha-special-souvenir-book",
      shortDescription: "Classic cream & maroon Poorna Kumbam and Parai cultural souvenir book.",
      image: "/images/books/book-04.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: bkCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Full-colour or monochrome offset book printing by SEKAR SWISS with custom cover design, Tamil & English typesetting, and durable perfect or hardcover binding.`,
        price: 12,
        priceType: "FROM",
        priceUnit: "per book",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 1000,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedKalvettu() {
  const kvCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "kalvettu" }, { name: "Kalvettu" }] },
  });
  if (!kvCat) return;

  if (!kvCat.image || kvCat.image.includes("placeholder") || kvCat.image.includes("/images/seed/")) {
    await prisma.category.update({
      where: { id: kvCat.id },
      data: { image: "/images/kalvettu/kalvettu-01.jpg" },
    });
  }

  const options = JSON.stringify([
    { name: "Format", values: ["Memorial Booklet (Ninaivu Malar)", "Folded Kalvettu Card", "Framed Tribute Print"] },
    { name: "Paper Finish", values: ["300gsm Glossy Art Cover", "300gsm Matt Laminated Cover", "Textured Cream Card"] },
  ]);

  const designs = [
    {
      code: "SS-KV-001",
      name: "Royal Blue Lord Ganesha & Lotus Kalvettu Booklet",
      slug: "royal-blue-lord-ganesha-lotus-kalvettu-booklet",
      shortDescription: "Respectful navy blue Lord Ganesha, pink lotus and peacock feather memorial souvenir booklet.",
      image: "/images/kalvettu/kalvettu-01.jpg",
    },
    {
      code: "SS-KV-002",
      name: "Nallur Temple & Saffron Kalvettu Memorial Booklet",
      slug: "nallur-temple-saffron-kalvettu-memorial-booklet",
      shortDescription: "Traditional sky blue & saffron Nallur temple gopuram remembrance souvenir booklet.",
      image: "/images/kalvettu/kalvettu-02.jpg",
    },
    {
      code: "SS-KV-003",
      name: "Lord Murugan & Floral Garland Kalvettu Booklet",
      slug: "lord-murugan-floral-garland-kalvettu-booklet",
      shortDescription: "Serene purple & blue Lord Murugan with floral garland 31st-day memorial booklet.",
      image: "/images/kalvettu/kalvettu-03.jpg",
    },
    {
      code: "SS-KV-004",
      name: "Sky Blue Lord Ganesha & Roses Kalvettu Booklet",
      slug: "sky-blue-lord-ganesha-roses-kalvettu-booklet",
      shortDescription: "Peaceful sky blue Lord Ganesha with rose garland remembrance souvenir booklet.",
      image: "/images/kalvettu/kalvettu-04.jpg",
    },
    {
      code: "SS-KV-005",
      name: "Crimson & Gold Temple Ganesha Kalvettu Booklet",
      slug: "crimson-gold-temple-ganesha-kalvettu-booklet",
      shortDescription: "Classic maroon, gold & temple arch Lord Ganesha memorial souvenir booklet.",
      image: "/images/kalvettu/kalvettu-05.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: kvCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Respectfully designed and printed with fast turnaround by SEKAR SWISS in Tamil & English, including photo retouching, tributes, and family messages.`,
        price: 4.5,
        priceType: "FROM",
        priceUnit: "per booklet",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 500,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedRollups() {
  const ruCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "rollup" }, { name: "Rollup" }] },
  });
  if (!ruCat) return;

  if (!ruCat.image || ruCat.image.includes("placeholder") || ruCat.image.includes("/images/seed/")) {
    await prisma.category.update({
      where: { id: ruCat.id },
      data: { image: "/images/rollup/rollup-02.jpg" },
    });
  }

  const options = JSON.stringify([
    { name: "Size", values: ["85 × 200 cm (Standard)", "100 × 200 cm (Wide)", "120 × 200 cm (XL)"] },
    { name: "Stand Type", values: ["Aluminium Standard + Carry Bag", "Deluxe Heavy Base + Carry Bag"] },
  ]);

  const designs = [
    {
      code: "SS-RU-001",
      name: "Cocktail & Bar Event Roll-Up Standee",
      slug: "cocktail-bar-event-rollup-standee",
      shortDescription: "Vibrant purple & gold cocktail bar and party event roll-up display standee.",
      image: "/images/rollup/rollup-01.jpg",
    },
    {
      code: "SS-RU-002",
      name: "Apiraa Textile Fashion & Saree Roll-Up Set",
      slug: "apiraa-textile-fashion-saree-rollup-set",
      shortDescription: "Colourful boutique, kids wear and saree shop portable roll-up display standee.",
      image: "/images/rollup/rollup-02.jpg",
    },
    {
      code: "SS-RU-003",
      name: "Gaanavi Aishvini Wedding Decor Roll-Up Standee",
      slug: "gaanavi-aishvini-wedding-decor-rollup-standee",
      shortDescription: "Royal peacock & purple Tamil wedding stage decoration showcase roll-up standee.",
      image: "/images/rollup/rollup-03.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: ruCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} High-resolution anti-curl full-colour roll-up banner printed by SEKAR SWISS, supplied complete with portable aluminium stand and padded carry bag.`,
        price: 89,
        priceType: "FROM",
        priceUnit: "per standee",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 150,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedGiftBags() {
  let gbCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "gift-bags" }, { name: "Gift Bags" }] },
  });
  if (!gbCat) {
    gbCat = await prisma.category.create({
      data: {
        name: "Gift Bags",
        slug: "gift-bags",
        description: "Luxury Tamil & English wedding, return-gift & ceremony bags with rope handles and gold foil finishes.",
        image: "/images/gift-bags/gb-01.jpg",
        sortOrder: 9,
        active: true,
        showOnHome: true,
      },
    });
  } else {
    const updateData: { active: boolean; showOnHome: boolean; sortOrder: number; image?: string } = {
      active: true,
      showOnHome: true,
      sortOrder: 9,
    };
    if (!gbCat.image || gbCat.image.includes("placeholder") || gbCat.image.includes("/images/seed/")) {
      updateData.image = "/images/gift-bags/gb-01.jpg";
    }
    gbCat = await prisma.category.update({ where: { id: gbCat.id }, data: updateData });
  }

  const oldSeedProducts = await prisma.product.findMany({
    where: { categoryId: gbCat.id, published: true, NOT: { code: { startsWith: "SS-GB-" } } },
    include: { images: true },
  });
  for (const op of oldSeedProducts) {
    if (op.images.length === 0 || op.images.every((img) => img.url.startsWith("/images/seed/"))) {
      await prisma.product.update({ where: { id: op.id }, data: { published: false, available: false } });
    }
  }

  const options = JSON.stringify([
    { name: "Size", values: ["Medium (22 × 30 × 10 cm)", "Large (26 × 35 × 12 cm)", "Extra Large (32 × 42 × 12 cm)"] },
    { name: "Finish", values: ["250gsm Gloss Laminated + Rope Handle", "300gsm Matt Laminated + Gold Foil"] },
  ]);

  const designs = [
    {
      code: "SS-GB-001",
      name: "Pink Lotus & Welcome Dancers Gift Bag (GB 2991)",
      slug: "pink-lotus-welcome-dancers-gift-bag",
      shortDescription: "Soft pink lotus and traditional Tamil welcome ceremony return-gift bag.",
      image: "/images/gift-bags/gb-01.jpg",
    },
    {
      code: "SS-GB-002",
      name: "Emerald Green & Royal Peacock Gift Bag",
      slug: "emerald-green-royal-peacock-gift-bag",
      shortDescription: "Deep forest green & gold paisley Tamil welcome peacock ceremony gift bag.",
      image: "/images/gift-bags/gb-02.jpg",
    },
    {
      code: "SS-GB-003",
      name: "Golden Yellow Lord Ganesha & Temple Gift Bag",
      slug: "golden-yellow-lord-ganesha-temple-gift-bag",
      shortDescription: "Auspicious yellow & crimson temple Lord Ganesha wedding return-gift bag.",
      image: "/images/gift-bags/gb-03.jpg",
    },
    {
      code: "SS-GB-004",
      name: "Royal Crimson & Gold Foil Ganesha Gift Bag",
      slug: "royal-crimson-gold-foil-ganesha-gift-bag",
      shortDescription: "Rich red & metallic gold floral border Lord Ganesha thank-you gift bag.",
      image: "/images/gift-bags/gb-04.jpg",
    },
    {
      code: "SS-GB-005",
      name: "Royal Blue & Gold Floral Welcome Gift Bag",
      slug: "royal-blue-gold-floral-welcome-gift-bag",
      shortDescription: "Deep sapphire blue damask & golden floral Welcome luxury wedding gift bag.",
      image: "/images/gift-bags/gb-05.jpg",
    },
    {
      code: "SS-GB-006",
      name: "Maroon Namaste & Vilakku Welcome Gift Bag",
      slug: "maroon-namaste-vilakku-welcome-gift-bag",
      shortDescription: "Traditional maroon damask with folded hands, oil lamp and Tamil welcome gift bag.",
      image: "/images/gift-bags/gb-06.jpg",
    },
    {
      code: "SS-GB-007",
      name: "Crimson Bride & Groom Silhouette Welcome Gift Bag",
      slug: "crimson-bride-groom-silhouette-welcome-gift-bag",
      shortDescription: "Elegant red floral damask & gold-foil bride and groom Welcome wedding gift bag.",
      image: "/images/gift-bags/gb-07.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: gbCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Durable laminated return-gift bag printed by SEKAR SWISS with strong rope handles and optional custom names or event details.`,
        price: 1.8,
        priceType: "FROM",
        priceUnit: "per bag",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 1000,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedWeddingInvitations() {
  let wdCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "wedding-invitation" }, { name: "Wedding Invitation" }] },
  });
  if (!wdCat) {
    wdCat = await prisma.category.create({
      data: {
        name: "Wedding Invitation",
        slug: "wedding-invitation",
        description: "Luxury Tamil & English wedding & reception invitation cards with laser-cut, gold foil and matching envelopes.",
        image: "/images/wedding/wd-12.jpg",
        sortOrder: 10,
        active: true,
        showOnHome: true,
      },
    });
  } else {
    const updateData: { active: boolean; showOnHome: boolean; sortOrder: number; image?: string } = {
      active: true,
      showOnHome: true,
      sortOrder: 10,
    };
    if (!wdCat.image || wdCat.image.includes("placeholder") || wdCat.image.includes("/images/seed/")) {
      updateData.image = "/images/wedding/wd-12.jpg";
    }
    wdCat = await prisma.category.update({ where: { id: wdCat.id }, data: updateData });
  }

  const options = JSON.stringify([
    { name: "Language", values: ["Tamil", "English", "Tamil + English", "German / French + Tamil"] },
    { name: "Finish", values: ["350gsm Gold Foil", "Laser-Cut Gatefold + Envelope", "350gsm Silk Laminated + Envelope"] },
  ]);

  const designs = [
    {
      code: "SS-WD-001",
      name: "Royal Navy Blue Chandelier & Couple Wedding Card",
      slug: "royal-navy-blue-chandelier-couple-wedding-card",
      shortDescription: "Deep royal blue damask with chandelier motif and bride & groom reception card.",
      image: "/images/wedding/wd-01.jpg",
    },
    {
      code: "SS-WD-002",
      name: "Royal Purple & Gold Chandelier Wedding Card",
      slug: "royal-purple-gold-chandelier-wedding-card",
      shortDescription: "Rich imperial purple & metallic gold chandelier couple wedding reception card.",
      image: "/images/wedding/wd-02.jpg",
    },
    {
      code: "SS-WD-003",
      name: "Crimson Red & Gold Chandelier Wedding Card",
      slug: "crimson-red-gold-chandelier-wedding-card",
      shortDescription: "Classic bridal crimson & gold chandelier couple silhouette wedding reception card.",
      image: "/images/wedding/wd-03.jpg",
    },
    {
      code: "SS-WD-004",
      name: "Emerald Green & Gold Chandelier Wedding Card",
      slug: "emerald-green-gold-chandelier-wedding-card",
      shortDescription: "Regal emerald green & gold chandelier couple silhouette wedding reception card.",
      image: "/images/wedding/wd-04.jpg",
    },
    {
      code: "SS-WD-005",
      name: "Crimson & Gold Monogram Damask Wedding Card",
      slug: "crimson-gold-monogram-damask-wedding-card",
      shortDescription: "Luxury crimson red & gold damask couple monogram with Ganesha motif wedding card.",
      image: "/images/wedding/wd-05.jpg",
    },
    {
      code: "SS-WD-006",
      name: "Royal Blue & Gold Monogram Damask Wedding Card",
      slug: "royal-blue-gold-monogram-damask-wedding-card",
      shortDescription: "Deep sapphire blue & gold damask couple monogram with Ganesha motif wedding card.",
      image: "/images/wedding/wd-06.jpg",
    },
    {
      code: "SS-WD-007",
      name: "Peacock Teal & Gold Monogram Damask Wedding Card",
      slug: "peacock-teal-gold-monogram-damask-wedding-card",
      shortDescription: "Modern peacock teal & gold damask couple monogram with Ganesha motif wedding card.",
      image: "/images/wedding/wd-07.jpg",
    },
    {
      code: "SS-WD-008",
      name: "Forest Green & Gold Monogram Damask Wedding Card",
      slug: "forest-green-gold-monogram-damask-wedding-card",
      shortDescription: "Rich emerald green & gold damask couple monogram with Ganesha motif wedding card.",
      image: "/images/wedding/wd-08.jpg",
    },
    {
      code: "SS-WD-009",
      name: "Traditional Tamil Couple & Map Wedding Card",
      slug: "traditional-tamil-couple-map-wedding-card",
      shortDescription: "Classic traditional Tamil bride & groom holding hands with heart motif wedding card.",
      image: "/images/wedding/wd-09.jpg",
    },
    {
      code: "SS-WD-010",
      name: "Emerald Green & Gold Foil Ganesha Wedding Card",
      slug: "emerald-green-gold-foil-ganesha-wedding-card",
      shortDescription: "Horizontal emerald green damask with gold-foil Ganesha emblem & floral corner wedding card.",
      image: "/images/wedding/wd-10.jpg",
    },
    {
      code: "SS-WD-011",
      name: "Ivory & Gold Calendar Save-the-Date Wedding Card",
      slug: "ivory-gold-calendar-save-the-date-wedding-card",
      shortDescription: "Soft pastel ivory & gold damask monogram wedding invitation with heart-marked date calendar.",
      image: "/images/wedding/wd-11.jpg",
    },
    {
      code: "SS-WD-012",
      name: "Ruby Laser-Cut Ganesha Wedding Card (WD-PC 3004)",
      slug: "ruby-laser-cut-ganesha-wedding-card-3004",
      shortDescription: "Luxury ruby magenta & gold laser-cut jaali Ganesha wedding card with matching envelope.",
      image: "/images/wedding/wd-12.jpg",
    },
    {
      code: "SS-WD-013",
      name: "Burgundy Laser-Cut Arch & Couple Card (WD-PC 3005)",
      slug: "burgundy-laser-cut-arch-couple-card-3005",
      shortDescription: "Royal burgundy & gold laser-cut peacock arch & couple wedding card with gold envelope.",
      image: "/images/wedding/wd-13.jpg",
    },
    {
      code: "SS-WD-014",
      name: "Royal Magenta Ganesha & Melam Wedding Card (WD-PC 3006)",
      slug: "royal-magenta-ganesha-melam-wedding-card-3006",
      shortDescription: "Traditional magenta & gold Lord Ganesha, Nadaswaram & Kuthuvilakku wedding card with envelope.",
      image: "/images/wedding/wd-14.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: wdCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Custom printed by SEKAR SWISS with your names, Tamil/English/German/French wording, personalised monogram, and matching envelope.`,
        price: 3.5,
        priceType: "FROM",
        priceUnit: "per card",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 1000,
        published: true,
        available: true,
        featured: i < 2,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedPubertyCeremony() {
  let pcCat = await prisma.category.findFirst({
    where: { OR: [{ slug: "puberty-ceremony" }, { name: "Puberty Ceremony" }] },
  });
  if (!pcCat) {
    pcCat = await prisma.category.create({
      data: {
        name: "Puberty Ceremony",
        slug: "puberty-ceremony",
        description: "Traditional Tamil & English Puberty Ceremony (Poopunitha Neerattu Vizha) invitation cards with matching envelopes.",
        image: "/images/puberty/pc-01.jpg",
        sortOrder: 11,
        active: true,
        showOnHome: true,
      },
    });
  } else {
    const updateData: { active: boolean; showOnHome: boolean; sortOrder: number; image?: string } = {
      active: true,
      showOnHome: true,
      sortOrder: 11,
    };
    if (!pcCat.image || pcCat.image.includes("placeholder") || pcCat.image.includes("/images/seed/")) {
      updateData.image = "/images/puberty/pc-01.jpg";
    }
    pcCat = await prisma.category.update({ where: { id: pcCat.id }, data: updateData });
  }

  const options = JSON.stringify([
    { name: "Language", values: ["Tamil", "English", "Tamil + English", "German / French + Tamil"] },
    { name: "Finish", values: ["350gsm Silk Laminated + Envelope", "350gsm Gold Foil + Envelope", "Die-Cut Gatefold + Envelope"] },
  ]);

  const designs = [
    {
      code: "SS-PC-001",
      name: "Lavender & Pink Traditional Puberty Ceremony Card (WD-PC 3009)",
      slug: "lavender-pink-traditional-puberty-ceremony-card-3009",
      shortDescription: "Traditional lavender & pink Poopunitha Neerattu Vizha invitation with blessing artwork and matching envelope.",
      image: "/images/puberty/pc-01.jpg",
    },
    {
      code: "SS-PC-002",
      name: "Antique Gold & Maroon Die-Cut Lotus Ceremony Card (WD-PC 3003)",
      slug: "antique-gold-maroon-die-cut-lotus-ceremony-card-3003",
      shortDescription: "Elegant antique gold floral damask with maroon Ganesha emblem, die-cut lotus flap and matching envelope.",
      image: "/images/puberty/pc-02.jpg",
    },
  ];

  for (let i = 0; i < designs.length; i++) {
    const d = designs[i];
    if (await prisma.product.findUnique({ where: { code: d.code } })) continue;
    await prisma.product.create({
      data: {
        code: d.code,
        name: d.name,
        slug: d.slug,
        categoryId: pcCat.id,
        shortDescription: d.shortDescription,
        description: `${d.shortDescription} Custom printed by SEKAR SWISS with your daughter's name, Tamil/English/German/French wording, ceremony details, and matching envelope.`,
        price: 3.5,
        priceType: "FROM",
        priceUnit: "per card",
        minQty: 1,
        stockMode: "MADE_TO_ORDER",
        stockQty: 1000,
        published: true,
        available: true,
        featured: true,
        options,
        sortOrder: i + 1,
        images: {
          create: { url: d.image, alt: d.name, isMain: true, sortOrder: 1 },
        },
      },
    });
  }
}

async function seedGalleryFromProducts() {
  await prisma.galleryImage.deleteMany({
    where: { url: { startsWith: "/images/seed/" } },
  });

  const existing = await prisma.galleryImage.findMany({ select: { url: true } });
  const existingUrls = new Set(existing.map((g) => g.url));

  const products = await prisma.product.findMany({
    where: { published: true },
    include: {
      category: { select: { name: true, sortOrder: true } },
      images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
    },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
  });

  const toCreate: { url: string; caption: string; sortOrder: number }[] = [];
  let sortOrder = existing.length + 1;

  for (const p of products) {
    const imgUrl = p.images[0]?.url;
    if (!imgUrl || imgUrl.startsWith("/images/seed/") || existingUrls.has(imgUrl)) continue;
    existingUrls.add(imgUrl);
    toCreate.push({
      url: imgUrl,
      caption: `${p.category.name} — ${p.name}`,
      sortOrder: sortOrder++,
    });
  }

  if (toCreate.length > 0) {
    await prisma.galleryImage.createMany({ data: toCreate });
  }

  // Ensure every product supports ordering from minimum 1 card with unlimited maximum
  await prisma.product.updateMany({ data: { minQty: 1 } });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

import Link from "next/link";
import { ArrowRight, Award, Headphones, ShieldCheck, Tag, Truck } from "lucide-react";
import { HeroSlider } from "@/components/site/HeroSlider";
import { ProductCard } from "@/components/site/ProductCard";
import { ReplayIntroButton } from "@/components/site/ReplayIntroButton";
import { WelcomeIntro } from "@/components/site/WelcomeIntro";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { prisma } from "@/lib/db";
import { getActiveOffers, getFeaturedProducts, getHomeCategories } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CAT_ACCENTS = [
  "from-[#fe0000] via-amber-400 to-[#b80000]",
  "from-[#e00000] via-amber-500 to-[#8a0000]",
  "from-[#fe0000] via-orange-400 to-[#b80000]",
  "from-[#b80000] via-amber-400 to-[#fe0000]",
  "from-[#e00000] via-amber-300 to-[#7a0000]",
];

export default async function HomePage() {
  const [slides, categories, featured, offers, s] = await Promise.all([
    prisma.heroSlide.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    getHomeCategories(),
    getFeaturedProducts(8),
    getActiveOffers(),
    getSettings(),
  ]);

  const offer = offers[0];

  const features = [
    { icon: Truck, title: s.deliveryNote || "Fast Delivery", sub: "Reliable & On-Time", badgeBg: "from-brand-600 to-rose-500" },
    { icon: ShieldCheck, title: "Premium Quality", sub: "Sharp Offset & Foil Prints", badgeBg: "from-amber-500 to-orange-600" },
    { icon: Headphones, title: "24/7 Support", sub: "WhatsApp & Phone Help", badgeBg: "from-teal-500 to-emerald-600" },
    { icon: Tag, title: "Best Prices", sub: "Direct Print House Rates", badgeBg: "from-purple-600 to-pink-600" },
  ];

  return (
    <div>
      <WelcomeIntro />
      <HeroSlider slides={slides} />

      {/* Colourful 3D Feature strip */}
      <section className="container-x -mt-5 relative z-20 sm:-mt-7">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {features.map((f, idx) => (
            <Reveal3D key={f.title} delay={idx * 70}>
              <Tilt3D intensity={10} className="rounded-2xl">
                <div className="card flex items-center gap-3 border-amber-300/60 bg-white/95 p-3.5 sm:p-5 shine-on-hover">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${f.badgeBg} text-white shadow-lg`}>
                    <f.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900 sm:text-sm">{f.title}</p>
                    <p className="text-[11px] text-gray-500 sm:text-xs">{f.sub}</p>
                  </div>
                </div>
              </Tilt3D>
            </Reveal3D>
          ))}
        </div>
      </section>

      {/* Dynamic main categories (Our Products) */}
      <section className="container-x mt-16">
        <Reveal3D>
          <h2 className="section-title">Our Products</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-600">
            Browse our printing categories. Click <b>View Details</b> to explore designs, prices and order online.
          </p>
        </Reveal3D>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c, idx) => (
            <Reveal3D key={c.id} delay={(idx % 4) * 70}>
              <Tilt3D intensity={13} className="h-full rounded-2xl">
                <Link
                  href={`/category/${c.slug}`}
                  className="card group flex h-full flex-col items-center overflow-hidden p-0 text-center transition duration-300 hover:border-amber-400 hover:shadow-card-hover shine-on-hover"
                >
                  <div className={`h-1.5 w-full bg-gradient-to-r ${CAT_ACCENTS[idx % CAT_ACCENTS.length]}`} />
                  <div className="flex w-full flex-1 flex-col items-center p-4">
                    <div className="aspect-[670/474] w-full overflow-hidden rounded-2xl bg-neutral-950 shadow-md">
                      <Img src={c.image} alt={c.name} className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]" />
                    </div>
                    <h3 className="mt-3 font-serif text-base font-bold text-gray-900 group-hover:text-brand-600 sm:text-lg">
                      {c.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {c.minPrice !== null ? (
                        <>From <span className="font-bold text-brand-600">{formatPrice(c.minPrice, s.currency)}</span></>
                      ) : (
                        `${c.productCount} designs`
                      )}
                    </p>
                    <span className="btn-primary btn-sm mt-auto pt-0 w-full mt-3">
                      View Details <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Tilt3D>
            </Reveal3D>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3 text-center">
          <Link href="/products" className="btn-primary shine-on-hover">
            View All Products <ArrowRight className="h-4 w-4" />
          </Link>
          <ReplayIntroButton />
        </div>
      </section>

      {/* Featured products in warm logo-red silk section */}
      {featured.length > 0 && (
        <section className="relative mt-16 overflow-hidden bg-gradient-to-br from-[#ffe5e5] via-[#fff3f3] to-[#ffefe6] py-16">
          <div aria-hidden className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-[#fe0000]/15 blur-3xl" />
          <div className="container-x relative">
            <Reveal3D>
              <h2 className="section-title">Featured Designs</h2>
              <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-700">
                Hand-picked wedding invitations, ceremony cards, flyers &amp; gift bags ready to customise.
              </p>
            </Reveal3D>
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {featured.map((p, idx) => (
                <Reveal3D key={p.id} delay={(idx % 4) * 70}>
                  <ProductCard product={p} />
                </Reveal3D>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Offer + Request a Quote banners */}
      <section className="container-x mt-16 grid gap-6 md:grid-cols-2">
        <Reveal3D>
          <Tilt3D intensity={8} className="h-full rounded-3xl">
            <div className="relative flex h-full items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#8a0000] via-[#c80000] to-[#5c0000] p-6 text-white shadow-2xl sm:p-8 shine-on-hover">
              <div className="z-10">
                <span className="badge bg-amber-300 text-[#3d0000]">Special Offer</span>
                <h3 className="mt-2 font-serif text-2xl font-extrabold sm:text-3xl">
                  {offer ? offer.title : "Flat 20% OFF"}
                </h3>
                <p className="mt-1 text-sm text-rose-100">
                  {offer ? offer.subtitle : "On selected wedding cards & bulk printing packages"}
                </p>
                <Link href={offer?.link || "/offers"} className="btn-gold btn-sm mt-4">
                  Shop Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <Img
                src={offer?.image || "/images/seed/offer-gift.jpg"}
                alt="Special offer"
                className="h-28 w-28 shrink-0 rounded-2xl border-2 border-amber-300/60 object-cover shadow-2xl sm:h-36 sm:w-36 animate-float"
              />
            </div>
          </Tilt3D>
        </Reveal3D>

        <Reveal3D delay={90}>
          <Tilt3D intensity={8} className="h-full rounded-3xl">
            <div className="flex h-full items-center justify-between gap-4 rounded-3xl bg-gradient-to-br from-[#e00000] via-[#b80000] to-[#7a0000] p-6 text-white shadow-2xl sm:p-8 shine-on-hover">
              <div>
                <span className="badge bg-white/20 text-amber-200">Custom Printing</span>
                <h3 className="mt-2 font-serif text-2xl font-extrabold sm:text-3xl">Request a Quote</h3>
                <p className="mt-1.5 text-sm text-rose-100">
                  Need custom sizes, gold foil stamping or bulk pricing? Fill the form and get your custom quote today!
                </p>
                <Link href="/contact" className="btn-light btn-sm mt-4">
                  Get Quote <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <Award className="hidden h-20 w-20 shrink-0 text-amber-300/60 sm:block animate-float" />
            </div>
          </Tilt3D>
        </Reveal3D>
      </section>

      {/* Deep Velvet Logo-Red Why Choose Us Section */}
      <section className="relative mt-16 overflow-hidden bg-gradient-to-br from-[#470000] via-[#8a0000] to-[#330000] py-16 text-white">
        <div aria-hidden className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-rose-500/20 blur-3xl" />
        <div className="container-x relative">
          <Reveal3D>
            <h2 className="flex items-center justify-center gap-4 text-center font-serif text-2xl font-bold text-amber-200 sm:text-3xl">
              <span className="h-0.5 w-10 bg-amber-400 sm:w-20" />
              Why Choose SEKAR SWISS
              <span className="h-0.5 w-10 bg-amber-400 sm:w-20" />
            </h2>
          </Reveal3D>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {[
              {
                title: "Tamil & Multilingual Typesetting",
                desc: "Expert Tamil, English, German and French invitation wording with proof approval before printing.",
              },
              {
                title: "Custom Design & Foil Finishing",
                desc: "Gold foil, laser-cut gatefolds, velvet boxes and custom logo gift bags crafted to perfection.",
              },
              {
                title: "Easy Online & WhatsApp Ordering",
                desc: "Browse designs, choose your quantity, submit your order and track progress step by step.",
              },
            ].map((item, idx) => (
              <Reveal3D key={item.title} delay={idx * 80}>
                <Tilt3D intensity={10} className="h-full rounded-2xl">
                  <div className="card-dark h-full p-6 shine-on-hover">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-sm font-extrabold text-[#3b0008] shadow-lg">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-4 font-serif text-lg font-bold text-amber-100">{item.title}</h3>
                    <p className="mt-2 text-sm text-rose-100/85">{item.desc}</p>
                  </div>
                </Tilt3D>
              </Reveal3D>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

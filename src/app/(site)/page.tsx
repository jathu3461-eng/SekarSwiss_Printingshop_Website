import Link from "next/link";
import { ArrowRight, Award, Headphones, ShieldCheck, Tag, Truck } from "lucide-react";
import { HeroSlider } from "@/components/site/HeroSlider";
import { ProductCard } from "@/components/site/ProductCard";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { prisma } from "@/lib/db";
import { getActiveOffers, getFeaturedProducts, getHomeCategories } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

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
    { icon: Truck, title: s.deliveryNote || "Fast Delivery", sub: "Reliable & On-Time" },
    { icon: ShieldCheck, title: "Premium Quality", sub: "Sharp Offset & Foil Prints" },
    { icon: Headphones, title: "24/7 Support", sub: "WhatsApp & Phone Help" },
    { icon: Tag, title: "Best Prices", sub: "Direct Print House Rates" },
  ];

  return (
    <div>
      <HeroSlider slides={slides} />

      {/* Feature strip */}
      <section className="container-x -mt-4 relative z-20 sm:-mt-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {features.map((f, idx) => (
            <Reveal3D key={f.title} delay={idx * 70}>
              <Tilt3D intensity={8} className="rounded-2xl">
                <div className="card flex items-center gap-3 p-3.5 sm:p-5 shine-on-hover">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 shadow-inner">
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
      <section className="container-x mt-14">
        <Reveal3D>
          <h2 className="section-title">Our Products</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-600">
            Browse our printing categories. Click <b>View Details</b> to explore designs, prices and order online.
          </p>
        </Reveal3D>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c, idx) => (
            <Reveal3D key={c.id} delay={(idx % 5) * 70}>
              <Tilt3D intensity={11} className="h-full rounded-2xl">
                <Link
                  href={`/category/${c.slug}`}
                  className="card group flex h-full flex-col items-center p-4 text-center transition duration-300 hover:shadow-card-hover shine-on-hover"
                >
                  <div className="aspect-square w-full overflow-hidden rounded-2xl bg-brand-50">
                    <Img src={c.image} alt={c.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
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
                  <span className="btn-primary btn-sm mt-3 w-full">
                    View Details <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </Tilt3D>
            </Reveal3D>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link href="/products" className="btn-primary shine-on-hover">
            View All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="mt-16 bg-blush py-14">
          <div className="container-x">
            <Reveal3D>
              <h2 className="section-title">Featured Designs</h2>
              <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-600">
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
      <section className="container-x mt-14 grid gap-6 md:grid-cols-2">
        <Reveal3D>
          <Tilt3D intensity={7} className="h-full rounded-3xl">
            <div className="relative flex h-full items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-r from-brand-50 to-brand-100 p-6 shadow-card sm:p-8 shine-on-hover">
              <div className="z-10">
                <span className="badge bg-brand-600 text-white">Special Offer</span>
                <h3 className="mt-2 font-serif text-2xl font-extrabold text-gray-900 sm:text-3xl">
                  {offer ? offer.title : "Flat 20% OFF"}
                </h3>
                <p className="mt-1 text-sm text-gray-700">
                  {offer ? offer.subtitle : "On selected wedding cards & bulk printing packages"}
                </p>
                <Link href={offer?.link || "/offers"} className="btn-primary btn-sm mt-4">
                  Shop Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <Img
                src={offer?.image || "/images/seed/offer-gift.svg"}
                alt="Special offer"
                className="h-28 w-28 shrink-0 rounded-2xl object-cover shadow-lg sm:h-36 sm:w-36 animate-float"
              />
            </div>
          </Tilt3D>
        </Reveal3D>

        <Reveal3D delay={90}>
          <Tilt3D intensity={7} className="h-full rounded-3xl">
            <div className="flex h-full items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-white shadow-card sm:p-8 shine-on-hover">
              <div>
                <h3 className="font-serif text-2xl font-extrabold sm:text-3xl">Request a Quote</h3>
                <p className="mt-1.5 text-sm text-brand-100">
                  Need custom sizes, foil stamping or bulk pricing? Fill the form and get your custom printing quote today!
                </p>
                <Link href="/contact" className="btn-light btn-sm mt-4">
                  Get Quote <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <Award className="hidden h-20 w-20 shrink-0 text-white/30 sm:block animate-float" />
            </div>
          </Tilt3D>
        </Reveal3D>
      </section>

      {/* Why Choose Us */}
      <section className="container-x mt-16">
        <Reveal3D>
          <h2 className="section-title">Why Choose SEKAR SWISS</h2>
        </Reveal3D>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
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
              <Tilt3D intensity={8} className="h-full rounded-2xl">
                <div className="card h-full p-6 shine-on-hover">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white shadow">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-4 font-serif text-lg font-bold text-gray-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-gray-600">{item.desc}</p>
                </div>
              </Tilt3D>
            </Reveal3D>
          ))}
        </div>
      </section>
    </div>
  );
}

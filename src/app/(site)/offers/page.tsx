import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Img } from "@/components/ui/Img";
import { Reveal3D } from "@/components/ui/Reveal3D";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { getActiveOffers } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Special Offers" };
export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const offers = await getActiveOffers();

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-r from-[#7a0000] via-[#e00000] to-[#990000] py-12 text-white">
        <div className="container-x text-center animate-fade-up">
          <span className="badge bg-amber-300 text-[#3b0008]">Exclusive Deals</span>
          <h1 className="mt-2 font-serif text-3xl font-extrabold sm:text-4xl">Special Offers</h1>
          <p className="mt-2 text-sm text-rose-100">Seasonal promotions &amp; bundle discounts from SEKAR SWISS.</p>
        </div>
      </section>

      <div className="container-x py-10">
        {offers.length === 0 ? (
          <div className="card p-10 text-center text-gray-500">
            No active promotions right now. <Link href="/contact" className="text-brand-600 underline">Request a bulk quote</Link> anytime!
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {offers.map((o, idx) => (
              <Reveal3D key={o.id} delay={idx * 80}>
                <Tilt3D intensity={10} className="h-full rounded-2xl">
                  <div className="card flex h-full flex-col justify-between gap-4 bg-gradient-to-br from-[#8a0000] via-[#e00000] to-[#7a0000] p-6 text-white sm:flex-row sm:items-center shine-on-hover">
                    <div>
                      {o.percent > 0 && <span className="badge bg-amber-300 text-[#3b0008]">{o.percent}% OFF</span>}
                      <h2 className="mt-2 font-serif text-2xl font-bold">{o.title}</h2>
                      {o.subtitle && <p className="mt-1 text-sm text-rose-100">{o.subtitle}</p>}
                      {o.endsAt && <p className="mt-2 text-xs text-amber-200">Valid until {formatDate(o.endsAt)}</p>}
                      <Link href={o.link || "/products"} className="btn-gold btn-sm mt-4">
                        Explore Offer <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    {o.image && <Img src={o.image} alt={o.title} className="h-32 w-32 shrink-0 rounded-2xl border-2 border-amber-300/60 object-cover shadow-2xl animate-float" />}
                  </div>
                </Tilt3D>
              </Reveal3D>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

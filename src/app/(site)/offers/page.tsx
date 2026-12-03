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
    <div className="container-x py-10">
      <Reveal3D>
        <div className="text-center">
          <h1 className="section-title">Special Offers</h1>
          <p className="mt-2 text-sm text-gray-600">Seasonal promotions &amp; bundle discounts from SEKAR SWISS.</p>
        </div>
      </Reveal3D>

      {offers.length === 0 ? (
        <div className="card mt-8 p-10 text-center text-gray-500">
          No active promotions right now. <Link href="/contact" className="text-brand-600 underline">Request a bulk quote</Link> anytime!
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {offers.map((o, idx) => (
            <Reveal3D key={o.id} delay={idx * 80}>
              <Tilt3D intensity={8} className="h-full rounded-2xl">
                <div className="card flex h-full flex-col justify-between gap-4 bg-gradient-to-br from-brand-50 to-white p-6 sm:flex-row sm:items-center shine-on-hover">
                  <div>
                    {o.percent > 0 && <span className="badge bg-brand-600 text-white">{o.percent}% OFF</span>}
                    <h2 className="mt-2 font-serif text-2xl font-bold text-gray-900">{o.title}</h2>
                    {o.subtitle && <p className="mt-1 text-sm text-gray-600">{o.subtitle}</p>}
                    {o.endsAt && <p className="mt-2 text-xs text-gray-500">Valid until {formatDate(o.endsAt)}</p>}
                    <Link href={o.link || "/products"} className="btn-primary btn-sm mt-4">
                      Explore Offer <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  {o.image && <Img src={o.image} alt={o.title} className="h-32 w-32 shrink-0 rounded-2xl object-cover shadow-lg animate-float" />}
                </div>
              </Tilt3D>
            </Reveal3D>
          ))}
        </div>
      )}
    </div>
  );
}

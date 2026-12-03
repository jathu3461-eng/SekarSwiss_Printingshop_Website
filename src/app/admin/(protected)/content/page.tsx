import {
  addGalleryImagesAction,
  createHeroSlideAction,
  createOfferAction,
  deleteGalleryImageAction,
  deleteHeroSlideAction,
  deleteOfferAction,
} from "@/app/admin/actions";
import { Img } from "@/components/ui/Img";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const [slides, offers, gallery] = await Promise.all([
    prisma.heroSlide.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.offer.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.galleryImage.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-10">
      <h1 className="font-serif text-2xl font-extrabold text-gray-900">Hero Slider, Offers &amp; Gallery</h1>

      {/* Hero slides */}
      <section className="card space-y-4 p-6">
        <h2 className="font-serif text-xl font-bold text-gray-900">Homepage Hero Slides</h2>
        <form action={createHeroSlideAction} className="grid gap-3 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
          <input name="kicker" className="input" placeholder="Small script line (e.g. Your Ideas…)" />
          <input name="title" required className="input" placeholder="Main heading *" />
          <input name="highlight" className="input" placeholder="Red highlight word" />
          <input name="subtitle" className="input sm:col-span-2" placeholder="Subtitle text" />
          <input name="link" className="input" defaultValue="/products" placeholder="Button link (/products)" />
          <input name="image" type="file" required accept="image/*" className="input py-2 text-xs sm:col-span-2" />
          <button className="btn-primary btn-sm">Add Slide</button>
        </form>
        <div className="grid gap-4 sm:grid-cols-3">
          {slides.map((s) => (
            <div key={s.id} className="overflow-hidden rounded-xl border border-gray-200">
              <Img src={s.image} alt={s.title} className="h-32 w-full object-cover" />
              <div className="flex items-center justify-between p-3 text-xs">
                <span className="font-semibold">{s.title} {s.highlight}</span>
                <form action={deleteHeroSlideAction}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="text-red-600 hover:underline">Delete</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Offers */}
      <section className="card space-y-4 p-6">
        <h2 className="font-serif text-xl font-bold text-gray-900">Special Offers</h2>
        <form action={createOfferAction} className="grid gap-3 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
          <input name="title" required className="input" placeholder="Offer title *" />
          <input name="subtitle" className="input" placeholder="Description" />
          <input name="percent" type="number" min="0" max="100" className="input" placeholder="% off (e.g. 20)" />
          <input name="link" className="input" defaultValue="/products" placeholder="Link (/category/wedding)" />
          <input name="endsAt" type="date" className="input" />
          <input name="image" type="file" accept="image/*" className="input py-2 text-xs" />
          <button className="btn-primary btn-sm">Add Offer</button>
        </form>
        <div className="grid gap-3 sm:grid-cols-2">
          {offers.map((o) => (
            <div key={o.id} className="flex items-center justify-between rounded-xl border border-gray-200 p-3 text-sm">
              <div>
                <p className="font-bold">{o.title}</p>
                <p className="text-xs text-gray-500">{o.subtitle}</p>
              </div>
              <form action={deleteOfferAction}>
                <input type="hidden" name="id" value={o.id} />
                <button className="text-xs text-red-600 hover:underline">Delete</button>
              </form>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery */}
      <section className="card space-y-4 p-6">
        <h2 className="font-serif text-xl font-bold text-gray-900">Printing Gallery</h2>
        <form action={addGalleryImagesAction} className="flex flex-wrap items-center gap-3 rounded-xl bg-gray-50 p-4">
          <input name="images" type="file" multiple required accept="image/*" className="input max-w-xs py-2 text-xs" />
          <input name="caption" className="input max-w-xs" placeholder="Caption (optional)" />
          <button className="btn-primary btn-sm">Upload Photos</button>
        </form>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {gallery.map((g) => (
            <div key={g.id} className="overflow-hidden rounded-xl border border-gray-200">
              <Img src={g.url} alt={g.caption} className="aspect-square w-full object-cover" />
              <div className="flex items-center justify-between p-2 text-xs">
                <span className="truncate text-gray-600">{g.caption || "Photo"}</span>
                <form action={deleteGalleryImageAction}>
                  <input type="hidden" name="id" value={g.id} />
                  <button className="text-red-600">×</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

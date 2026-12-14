import { GalleryGrid } from "@/components/site/GalleryGrid";
import { prisma } from "@/lib/db";

export const metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const rawImages = await prisma.galleryImage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  const isWeddingInvitation = (img: { caption: string; url: string }) => {
    const cap = img.caption.toLowerCase();
    return img.url.toLowerCase().includes("/images/wedding/") || cap.startsWith("wedding invitation");
  };
  const images = [...rawImages].sort((a, b) => {
    const aW = isWeddingInvitation(a) ? 0 : 1;
    const bW = isWeddingInvitation(b) ? 0 : 1;
    return aW - bW;
  });

  return (
    <div>
      <section className="bg-gradient-to-r from-[#7a0000] via-[#e00000] to-[#990000] py-12 text-white">
        <div className="container-x text-center animate-fade-up">
          <span className="badge bg-amber-300 text-[#3b0008]">Showcase</span>
          <h1 className="mt-2 font-serif text-3xl font-extrabold sm:text-4xl">Our Printing Gallery</h1>
          <p className="mt-2 text-sm text-rose-100">Wedding invitations, birthday cards, flyers, visiting cards, Arangetram, banners, books, Kalvettu &amp; roll-up standees.</p>
        </div>
      </section>

      <div className="container-x py-8">
        {images.length === 0 ? (
          <div className="card p-10 text-center text-gray-500">Gallery photos will appear here soon.</div>
        ) : (
          <GalleryGrid items={images} />
        )}
      </div>
    </div>
  );
}

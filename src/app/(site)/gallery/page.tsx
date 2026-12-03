import { GalleryGrid } from "@/components/site/GalleryGrid";
import { prisma } from "@/lib/db";

export const metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const images = await prisma.galleryImage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });

  return (
    <div className="container-x py-10">
      <div className="text-center">
        <h1 className="section-title">Our Printing Gallery</h1>
        <p className="mt-2 text-sm text-gray-600">Recent invitation cards, flyers, gift bags and custom prints.</p>
      </div>
      {images.length === 0 ? (
        <div className="card mt-8 p-10 text-center text-gray-500">Gallery photos will appear here soon.</div>
      ) : (
        <GalleryGrid items={images} />
      )}
    </div>
  );
}

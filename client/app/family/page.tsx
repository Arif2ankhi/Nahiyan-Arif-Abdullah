import type { Metadata } from "next";
import { MediaGallery } from "@/components/media-gallery";

export const metadata: Metadata = {
  title: "Family",
  description: "Family photos from the archive.",
};

export default function FamilyPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <MediaGallery
        title="Family"
        description="Family photos from the archive."
        category="family"
        type="image"
        uploadHref="/upload?category=family"
      />
    </main>
  );
}

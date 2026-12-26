import type { Metadata } from "next";
import { MediaGallery } from "@/components/media-gallery";

export const metadata: Metadata = {
  title: "Little Creations",
  description: "Block towers, wild drawings & silly masterpieces.",
};

export default function CreationsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <MediaGallery
        title="Little Creations"
        description="Block towers, wild drawings & silly masterpieces"
        category="creations"
        uploadHref="/upload?category=creations"
      />
    </main>
  );
}

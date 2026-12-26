import type { Metadata } from "next";
import { MediaGallery } from "@/components/media-gallery";

export const metadata: Metadata = {
  title: "Videos",
  description: "Family videos from the archive.",
};

export default function VideosPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <MediaGallery
        title="Videos"
        type="video"
        uploadHref="/upload?type=video"
      />
    </main>
  );
}

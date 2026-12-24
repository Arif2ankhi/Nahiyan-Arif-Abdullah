import type { Metadata } from "next";
import { MediaGallery } from "@/components/media-gallery";

export const metadata: Metadata = {
  title: "Family",
  description: "Photos and videos of family moments.",
};

export default function FamilyPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <MediaGallery title="Family" category="family" />
    </main>
  );
}

import type { Metadata } from "next";
import { MediaGallery } from "@/components/media-gallery";
import { getChapter } from "@/lib/chapters";

type YearPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: YearPageProps): Promise<Metadata> {
  const { slug } = await params;
  const chapter = getChapter(slug);
  return {
    title: chapter ? `${chapter.title} (${slug}) Memories` : `${slug} Memories`,
  };
}

export default async function YearPage({ params }: YearPageProps) {
  const { slug } = await params;
  const chapter = getChapter(slug);
  const label = slug.replace("-", "–");

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <MediaGallery
        eyebrow={label}
        title={chapter?.title ?? `${label} Memories`}
        description={
          chapter
            ? `The ${chapter.title} chapter — little moments from ${label}.`
            : "Photos and videos from the family archive."
        }
        year={slug}
        uploadHref={`/upload?year=${slug}&category=son`}
      />
    </main>
  );
}

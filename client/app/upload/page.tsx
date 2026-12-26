import type { Metadata } from "next";
import { UploadForm } from "@/components/upload-form";

export const metadata: Metadata = {
  title: "Upload",
  description: "Add a new photo or video to the family archive.",
};

type UploadPageProps = {
  searchParams: Promise<{
    year?: string | string[];
    category?: string | string[];
    type?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function UploadPage({ searchParams }: UploadPageProps) {
  const params = await searchParams;
  const initialYear = firstParam(params.year);
  const initialCategory = firstParam(params.category);
  const initialType = firstParam(params.type);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-10">
      <UploadForm
        key={`${initialYear ?? ""}:${initialCategory ?? ""}:${initialType ?? ""}`}
        initialYear={initialYear}
        initialCategory={initialCategory}
        initialType={initialType}
      />
    </main>
  );
}

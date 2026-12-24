import type { Metadata } from "next";
import { UploadForm } from "@/components/upload-form";

export const metadata: Metadata = {
  title: "Upload",
  description: "Add a new photo or video to the family archive.",
};

export default function UploadPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-10">
      <UploadForm />
    </main>
  );
}

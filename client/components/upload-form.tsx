"use client";

import { useEffect, useState, type DragEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CircleCheck,
  CloudUpload,
  FileUp,
  LoaderCircle,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import type { MediaItem } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { CHAPTERS, getChapter, getCurrentChapterYear } from "@/lib/chapters";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { value: "son", label: "Son — Nahiyan's moments" },
  { value: "family", label: "Family — everyone together" },
  { value: "creations", label: "Little Creations — drawings, crafts & silly faces" },
] as const;

type Category = (typeof CATEGORIES)[number]["value"];

const MAX_FILE_MB = 100;

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-white/70 px-3 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900/60";

type UploadFormProps = {
  initialYear?: string;
  initialCategory?: string;
  initialType?: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function resolveInitialYear(value?: string) {
  return CHAPTERS.some((chapter) => chapter.year === value) ? value : undefined;
}

function resolveInitialCategory(value?: string) {
  return CATEGORIES.some((option) => option.value === value)
    ? (value as Category)
    : undefined;
}

export function UploadForm({
  initialYear,
  initialCategory,
  initialType,
}: UploadFormProps) {
  const { data: session, isPending } = authClient.useSession();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [year, setYear] = useState(
    () => resolveInitialYear(initialYear) ?? getCurrentChapterYear(),
  );
  const [category, setCategory] = useState<Category>(
    () => resolveInitialCategory(initialCategory) ?? "son",
  );
  const accept =
    initialType === "video" || initialType === "image"
      ? `${initialType}/*`
      : "image/*,video/*";
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<"idle" | "uploading" | "success">(
    "idle",
  );
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<MediaItem | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function acceptFile(next: File | null) {
    if (!next || status === "uploading") return;

    if (
      !next.type.startsWith("image/") &&
      !next.type.startsWith("video/")
    ) {
      setMessage("Please choose an image or video file.");
      return;
    }

    if (next.size > MAX_FILE_MB * 1024 * 1024) {
      setMessage(
        `That file is too large. Please choose a file under ${MAX_FILE_MB} MB.`,
      );
      return;
    }

    setMessage(null);
    setStatus("idle");
    setUploaded(null);
    setProgress(0);
    setFile(next);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files?.[0] ?? null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "uploading") return;
    if (!file) {
      setMessage("Choose a photo or video to upload first.");
      return;
    }

    setStatus("uploading");
    setProgress(0);
    setMessage(null);
    setUploaded(null);

    const formData = new FormData();
    formData.append(
      file.type.startsWith("video/") ? "video" : "photo",
      file,
    );
    formData.append("year", year);
    formData.append("category", category);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/media/upload");
    xhr.withCredentials = true;

    xhr.upload.onprogress = (progressEvent) => {
      if (!progressEvent.lengthComputable) return;
      setProgress(
        Math.min(
          99,
          Math.round((progressEvent.loaded / progressEvent.total) * 100),
        ),
      );
    };

    xhr.onload = () => {
      let data: (MediaItem & { error?: string }) | null = null;
      try {
        data = JSON.parse(xhr.responseText) as MediaItem & { error?: string };
      } catch {
        data = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && data && !data.error) {
        setUploaded(data);
        setProgress(100);
        setStatus("success");
        setMessage(null);
        setFile(null);
        return;
      }

      setStatus("idle");
      setProgress(0);
      setMessage(
        xhr.status === 401
          ? "Your session has expired. Please sign in again."
          : data?.error || "Upload failed. Please try again.",
      );
    };

    xhr.onerror = () => {
      setStatus("idle");
      setProgress(0);
      setMessage(
        "Could not reach the server. Make sure the API is running, then try again.",
      );
    };

    xhr.send(formData);
  }

  if (isPending) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-56 rounded-full" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!session) {
    return (
      <Card className="rounded-3xl border-white/70 bg-white/85 shadow-2xl shadow-sky-500/10 ring-1 ring-white/60 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75 dark:ring-white/5">
        <CardHeader>
          <CardTitle className="bg-linear-to-r from-teal-600 via-sky-600 to-indigo-600 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent dark:from-teal-300 dark:via-sky-300 dark:to-violet-300">
            Sign in to upload memories
          </CardTitle>
          <CardDescription>
            Only signed-in family members can add photos and videos to the
            archive.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Link
            href="/sign-in"
            className={cn(
              buttonVariants(),
              "rounded-full bg-linear-to-r from-teal-500 to-sky-500 text-white shadow-md shadow-teal-500/25 hover:from-teal-600 hover:to-sky-600 hover:text-white",
            )}
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-full border-sky-200 bg-white/60 dark:border-sky-400/20 dark:bg-slate-900/50",
            )}
          >
            Sign Up
          </Link>
        </CardContent>
      </Card>
    );
  }

  const uploading = status === "uploading";
  const uploadedChapter = uploaded ? getChapter(uploaded.year) : undefined;

  return (
    <section className="space-y-6">
      <div className="text-center sm:text-left">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-white/70 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-teal-700 uppercase shadow-sm backdrop-blur-sm dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300">
          Add to the archive
        </span>
        <h1 className="mt-3 bg-linear-to-r from-teal-600 via-sky-600 to-indigo-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl dark:from-teal-300 dark:via-sky-300 dark:to-violet-300">
          Upload a Memory
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
          Share a photo or video and tuck it into the right chapter.
        </p>
      </div>

      <Card className="rounded-3xl border-white/70 bg-white/85 shadow-2xl shadow-sky-500/10 ring-1 ring-white/60 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75 dark:ring-white/5">
        <CardContent className="p-5 sm:p-6">
          {status === "success" && uploaded && (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-teal-200/80 bg-linear-to-br from-teal-50 via-sky-50 to-emerald-50 p-4 dark:border-teal-400/20 dark:from-teal-400/10 dark:via-sky-400/10 dark:to-emerald-400/10"
            >
              <div className="flex items-start gap-3">
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-teal-600 dark:text-teal-300"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Memory uploaded!
                  </p>
                  <p className="mt-0.5 truncate text-sm text-slate-600 dark:text-slate-300">
                    {uploaded.filename || "Family memory"} · {uploaded.year} ·{" "}
                    {uploaded.category}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/year/${uploaded.year}`}
                      className={cn(
                        buttonVariants({ size: "sm" }),
                        "rounded-full bg-linear-to-r from-teal-500 to-sky-500 px-4 text-white shadow-md shadow-teal-500/25 hover:from-teal-600 hover:to-sky-600 hover:text-white",
                      )}
                    >
                      View uploaded memory
                    </Link>
                    {uploaded.category === "family" && (
                      <Link
                        href="/family"
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "rounded-full border-sky-200 bg-white/60 dark:border-sky-400/20 dark:bg-slate-900/50",
                        )}
                      >
                        Family gallery
                      </Link>
                    )}
                    {uploaded.category === "creations" && (
                      <Link
                        href="/creations"
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "rounded-full border-sky-200 bg-white/60 dark:border-sky-400/20 dark:bg-slate-900/50",
                        )}
                      >
                        Little Creations gallery
                      </Link>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Filed in {uploadedChapter?.title ?? uploaded.year} (
                    {uploaded.year})
                  </p>
                </div>
                <div className="relative hidden size-20 shrink-0 overflow-hidden rounded-xl bg-slate-950/90 sm:block">
                  {uploaded.type === "video" ? (
                    <video
                      src={uploaded.url}
                      muted
                      playsInline
                      className="pointer-events-none size-full bg-slate-950 object-contain"
                    />
                  ) : (
                    <Image
                      src={uploaded.url}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {file && previewUrl ? (
              <div className="overflow-hidden rounded-2xl border border-sky-100 bg-slate-950 shadow-lg shadow-slate-900/10 dark:border-sky-400/15">
                <div className="relative aspect-video w-full">
                  {file.type.startsWith("video/") ? (
                    <video
                      src={previewUrl}
                      controls
                      playsInline
                      className="size-full object-contain"
                    />
                  ) : (
                    <Image
                      src={previewUrl}
                      alt="Selected memory preview"
                      fill
                      unoptimized
                      className="object-contain"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setMessage(null);
                    }}
                    disabled={uploading}
                    aria-label="Remove selected file"
                    title="Remove selected file"
                    className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full border border-white/30 bg-slate-950/60 text-white backdrop-blur-sm transition-all hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-400/40 disabled:opacity-50"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-3 bg-white/80 px-4 py-2.5 text-xs dark:bg-slate-900/80">
                  <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                    {file.name}
                  </span>
                  <span className="shrink-0 text-muted-foreground">
                    {formatBytes(file.size)}
                  </span>
                </div>
              </div>
            ) : null}

            <label
              htmlFor="media-file"
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "copy";
                if (!uploading) setDragging(true);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setDragging(false);
                }
              }}
              onDrop={handleDrop}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-all duration-200 focus-within:ring-4 focus-within:ring-teal-400/30",
                dragging
                  ? "border-teal-500 bg-teal-50/80 dark:border-teal-400 dark:bg-teal-400/10"
                  : "border-sky-200/90 bg-white/60 hover:border-teal-400 hover:bg-white/85 dark:border-sky-400/20 dark:bg-slate-900/40 dark:hover:border-teal-400/50 dark:hover:bg-slate-900/60",
                uploading && "pointer-events-none opacity-60",
              )}
            >
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 to-sky-500 text-white shadow-lg shadow-teal-500/25">
                <CloudUpload
                  aria-hidden="true"
                  className="size-6"
                  strokeWidth={2.1}
                />
              </span>
              <span className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                {dragging
                  ? "Drop it right here"
                  : file
                    ? "Choose a different file"
                    : "Drag & drop a photo or video"}
              </span>
              <span className="text-xs text-muted-foreground">
                or click to browse · JPG, PNG, GIF, MP4, MOV and more · up to{" "}
                {MAX_FILE_MB} MB
              </span>
              <input
                id="media-file"
                type="file"
                accept={accept}
                disabled={uploading}
                className="sr-only"
                onChange={(event) => {
                  acceptFile(event.target.files?.[0] ?? null);
                  event.target.value = "";
                }}
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="year">Year</Label>
                <select
                  id="year"
                  name="year"
                  value={year}
                  disabled={uploading}
                  onChange={(event) => setYear(event.target.value)}
                  className={selectClass}
                >
                  {CHAPTERS.map((chapter) => (
                    <option key={chapter.year} value={chapter.year}>
                      {chapter.year} — {chapter.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  name="category"
                  value={category}
                  disabled={uploading}
                  onChange={(event) =>
                    setCategory(event.target.value as Category)
                  }
                  className={selectClass}
                >
                  {CATEGORIES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {uploading && (
              <div role="status" aria-live="polite" className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-3.5 animate-spin text-teal-500"
                    />
                    Uploading your memory...
                  </span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sky-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-teal-500 to-sky-500 transition-[width] duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {message && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-300"
              >
                {message}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                size="lg"
                disabled={!file || uploading}
                className="gap-2 rounded-full bg-linear-to-r from-teal-500 to-sky-500 px-5 font-semibold text-white shadow-lg shadow-teal-500/25 hover:from-teal-600 hover:to-sky-600 hover:text-white dark:from-teal-400 dark:to-sky-400 dark:text-slate-950 dark:hover:from-teal-300 dark:hover:to-sky-300 dark:hover:text-slate-950"
              >
                {uploading ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <FileUp aria-hidden="true" className="size-4" />
                )}
                {uploading ? `Uploading ${progress}%` : "Upload memory"}
              </Button>
              <p className="text-xs text-muted-foreground">
                {file
                  ? "Ready when you are."
                  : "Pick a file to unlock upload."}
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}

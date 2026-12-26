"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LoaderCircle, Maximize2, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MediaLightbox } from "@/components/media-lightbox";
import { Pagination } from "@/components/pagination";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { MediaItem } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 30;

type MediaGalleryProps = {
  title: string;
  eyebrow?: string;
  description?: string;
  year?: string;
  category?: string;
  type?: "image" | "video";
  uploadHref?: string;
};

export function MediaGallery({
  title,
  eyebrow,
  description,
  year,
  category,
  type,
  uploadHref: uploadHrefProp,
}: MediaGalleryProps) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id;
  const isAdmin = session?.user.role === "admin";
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const galleryRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      setItems([]);
      setError(null);
      setLoading(false);
      setLightboxIndex(null);
      setPage(1);
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams();
    if (year) params.set("year", year);
    if (category) params.set("category", category);
    if (type) params.set("type", type);

    setLoading(true);
    setError(null);
    setActionError(null);
    setLightboxIndex(null);
    setPage(1);

    fetch(`/api/media?${params}`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401) {
          throw new Error("Your session has expired. Please sign in again.");
        }
        if (!response.ok) {
          throw new Error("Could not load memories. Please try again.");
        }
        return (await response.json()) as MediaItem[];
      })
      .then((data) => {
        // Keep collections isolated even if the API returns an unexpected type.
        const filtered = type
          ? data.filter((entry) => entry.type === type)
          : data;
        // The API returns newest first; flip it so the album's last item
        // appears first and the first item appears last.
        if (!controller.signal.aborted) setItems([...filtered].reverse());
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Could not load memories.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [userId, isPending, year, category, type]);

  function requestDelete(item: MediaItem) {
    setActionError(null);
    setDeleteError(null);
    setDeleteTarget(item);
  }

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visibleItems = items.slice(pageStart, pageStart + PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  function handlePageChange(nextPage: number) {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    if (clamped === currentPage) return;
    setPage(clamped);
    setLightboxIndex(null);
    window.requestAnimationFrame(() => {
      galleryRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  function handleDialogOpenChange(open: boolean) {
    if (!open && isDeleting) return;
    if (!open) {
      setDeleteTarget(null);
      setDeleteError(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || isDeleting) return;

    const item = deleteTarget;
    setActionError(null);
    setDeleteError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/media/${item._id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Could not delete this memory.");
      }

      setItems((current) =>
        current.filter((entry) => entry._id !== item._id),
      );
      setDeleteTarget(null);
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error ? err.message : "Could not delete this memory.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const showSkeleton = isPending || (Boolean(userId) && loading);
  const fallbackUploadParams = new URLSearchParams();
  if (year) fallbackUploadParams.set("year", year);
  if (category) fallbackUploadParams.set("category", category);
  const fallbackQuery = fallbackUploadParams.toString();
  const uploadHref =
    uploadHrefProp ?? (fallbackQuery ? `/upload?${fallbackQuery}` : "/upload");

  return (
    <section ref={galleryRef} className="scroll-mt-32">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          {eyebrow && (
            <span className="inline-flex items-center rounded-full border border-teal-200/80 bg-white/70 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-teal-700 uppercase shadow-sm backdrop-blur-sm dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300">
              {eyebrow}
            </span>
          )}
          <h1 className="mt-2 bg-linear-to-r from-teal-600 via-sky-600 to-indigo-600 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl dark:from-teal-300 dark:via-sky-300 dark:to-violet-300">
            {title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {description ?? "Photos and videos from the family archive."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {userId && !loading && !error && (
            <p className="rounded-full border border-sky-100 bg-white/60 px-3 py-1 text-xs font-medium text-muted-foreground dark:border-sky-400/10 dark:bg-slate-900/40">
              {items.length} {items.length === 1 ? "memory" : "memories"}
            </p>
          )}
          {userId && (
            <Link
              href={uploadHref}
              className={cn(
                buttonVariants({ size: "sm" }),
                "gap-1.5 rounded-full bg-linear-to-r from-teal-500 to-sky-500 px-4 text-white shadow-md shadow-teal-500/25 hover:from-teal-600 hover:to-sky-600 hover:text-white dark:from-teal-400 dark:to-sky-400 dark:text-slate-950 dark:shadow-sky-500/20 dark:hover:from-teal-300 dark:hover:to-sky-300 dark:hover:text-slate-950",
              )}
            >
              <Plus aria-hidden="true" className="size-4" strokeWidth={2.4} />
              Add Photo / Video
            </Link>
          )}
        </div>
      </div>

      {actionError && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-300"
        >
          {actionError}
        </p>
      )}

      {showSkeleton ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="aspect-[4/3] w-full rounded-2xl" />
          ))}
        </div>
      ) : !userId ? (
        <Card className="rounded-3xl border-white/70 bg-white/85 shadow-xl shadow-sky-500/10 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75">
          <CardHeader>
            <CardTitle>Sign in to view this collection</CardTitle>
            <CardDescription>
              This part of the archive is private to family members.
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
      ) : error ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            {error}
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card className="rounded-3xl border-dashed border-sky-200/90 bg-white/60 dark:border-sky-400/20 dark:bg-slate-900/40">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-teal-100 to-sky-100 text-teal-600 shadow-sm dark:from-teal-400/15 dark:to-sky-400/15 dark:text-teal-300">
              <Sparkles
                aria-hidden="true"
                className="size-7"
                strokeWidth={2}
              />
            </div>
            <div className="space-y-1">
              <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
                No memories here yet
              </p>
              <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                Photos and videos for this chapter will appear here soon.
              </p>
            </div>
            <Link
              href={uploadHref}
              className={cn(
                buttonVariants({ size: "sm" }),
                "gap-1.5 rounded-full bg-linear-to-r from-teal-500 to-sky-500 px-4 text-white shadow-md shadow-teal-500/25 hover:from-teal-600 hover:to-sky-600 hover:text-white dark:from-teal-400 dark:to-sky-400 dark:text-slate-950 dark:shadow-sky-500/20 dark:hover:from-teal-300 dark:hover:to-sky-300 dark:hover:text-slate-950",
              )}
            >
              <Plus aria-hidden="true" className="size-4" strokeWidth={2.4} />
              Upload a memory
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, index) => (
            <div
              key={item._id}
              className="group/card relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/70 bg-muted shadow-lg shadow-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-500/10 dark:border-white/10 dark:bg-slate-900/70"
            >
              {item.type === "video" ? (
                <video
                  controls
                  preload="metadata"
                  src={item.url}
                  className="size-full bg-slate-950 object-contain"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setLightboxIndex(pageStart + index)}
                  aria-label={`Enlarge ${item.filename || "memory"}`}
                  className="relative block size-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-400/60"
                >
                  <Image
                    src={item.url}
                    alt={item.filename || `${item.year} family memory`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-top transition-transform duration-300 group-hover/card:scale-105"
                  />
                </button>
              )}

              <button
                type="button"
                onClick={() => setLightboxIndex(pageStart + index)}
                aria-label={`View details for ${item.filename || "memory"}`}
                title="View memory"
                className="absolute top-3 left-3 z-10 inline-flex size-9 items-center justify-center rounded-full border border-white/70 bg-white/85 text-slate-700 shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-sky-500 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400/40 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-sky-500 dark:hover:text-white"
              >
                <Maximize2
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2.2}
                />
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => requestDelete(item)}
                  aria-label={`Delete ${item.filename || "memory"}`}
                  title="Delete memory"
                  className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full border border-white/70 bg-white/85 text-slate-700 shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-rose-500 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-400/40 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-rose-500 dark:hover:text-white"
                >
                  <Trash2
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={2.2}
                  />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {!showSkeleton && userId && !error && items.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          className="mt-8"
        />
      )}

      <MediaLightbox
        items={items}
        index={lightboxIndex}
        onIndexChange={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={handleDialogOpenChange}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <Trash2 aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete this memory?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove it from your archive and Cloudinary.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-300"
            >
              {deleteError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-rose-600 text-white shadow-sm hover:bg-rose-700 focus-visible:border-rose-500 focus-visible:ring-rose-400/40 dark:bg-rose-600 dark:hover:bg-rose-500 dark:focus-visible:ring-rose-400/40"
            >
              {isDeleting ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

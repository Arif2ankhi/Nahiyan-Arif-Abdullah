"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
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

type MediaGalleryProps = {
  title: string;
  eyebrow?: string;
  description?: string;
  year?: string;
  category?: string;
  type?: "image" | "video";
};

export function MediaGallery({
  title,
  eyebrow,
  description,
  year,
  category,
  type,
}: MediaGalleryProps) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id;
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      setItems([]);
      setError(null);
      setLoading(false);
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
        if (!controller.signal.aborted) setItems(data);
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

  async function handleDelete(item: MediaItem) {
    const label = item.filename || "this memory";
    if (
      !window.confirm(
        `Delete "${label}"? It will be removed from Cloudinary and the archive.`,
      )
    ) {
      return;
    }

    setActionError(null);
    setDeletingId(item._id);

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
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Could not delete this memory.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  const showSkeleton = isPending || (Boolean(userId) && loading);

  return (
    <section>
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
        {userId && !loading && !error && (
          <p className="rounded-full border border-sky-100 bg-white/60 px-3 py-1 text-xs font-medium text-muted-foreground dark:border-sky-400/10 dark:bg-slate-900/40">
            {items.length} {items.length === 1 ? "memory" : "memories"}
          </p>
        )}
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
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center text-sm text-muted-foreground">
            <p>No memories here yet.</p>
            <Link
              href="/upload"
              className={cn(
                buttonVariants({ size: "sm" }),
                "rounded-full bg-linear-to-r from-teal-500 to-sky-500 px-4 text-white shadow-md shadow-teal-500/25 hover:from-teal-600 hover:to-sky-600 hover:text-white",
              )}
            >
              Upload a memory
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card
              key={item._id}
              className="group/card gap-0 overflow-hidden rounded-2xl border-white/70 py-0 shadow-lg shadow-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-500/10 dark:border-white/10 dark:bg-slate-900/70"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {item.type === "video" ? (
                  <video
                    controls
                    preload="metadata"
                    src={item.url}
                    className="size-full bg-black object-cover"
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={item.filename || `${item.year} family memory`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover/card:scale-105"
                  />
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  disabled={deletingId === item._id}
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
              </div>
              <CardContent className="px-4 py-3">
                <p className="truncate text-sm font-medium">
                  {item.filename || `${item.year} memory`}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.year} · {item.category} ·{" "}
                  {item.type === "video" ? "Video" : "Photo"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

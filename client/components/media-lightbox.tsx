"use client";

import { useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MediaItem } from "@/lib/api";
import { cn } from "@/lib/utils";

type MediaLightboxProps = {
  items: MediaItem[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

const navButtonClass =
  "absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-950/70 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:pointer-events-none disabled:opacity-30 sm:size-11";

export function MediaLightbox({
  items,
  index,
  onIndexChange,
  onClose,
}: MediaLightboxProps) {
  const total = items.length;
  const activeIndex =
    index !== null && index >= 0 && index < total ? index : null;
  const item = activeIndex !== null ? items[activeIndex] : null;
  const isOpen = item !== null;

  useEffect(() => {
    if (activeIndex === null || total < 2) return;
    const current: number = activeIndex;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const delta = event.key === "ArrowLeft" ? -1 : 1;
      onIndexChange((current + delta + total) % total);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, total, onIndexChange]);

  function handleOpenChange(open: boolean) {
    if (!open) onClose();
  }

  function step(delta: -1 | 1) {
    if (activeIndex === null || total < 2) return;
    onIndexChange((activeIndex + delta + total) % total);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-slate-950/85 backdrop-blur-md supports-backdrop-filter:backdrop-blur-md dark:bg-black/90"
        className="flex h-[88dvh] max-h-[880px] w-[calc(100vw-1rem)] max-w-[calc(100vw-1rem)] flex-col gap-0 overflow-hidden rounded-2xl bg-slate-950 p-0 text-slate-100 ring-1 ring-white/10 duration-200 sm:w-[calc(100vw-2rem)] sm:max-w-6xl"
      >
        {item && activeIndex !== null && (
          <>
            <DialogTitle className="sr-only">
              {item.type === "video" ? "Video preview" : "Photo preview"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Viewing memory {activeIndex + 1} of {total}. Use the left and
              right arrow keys to browse, and Escape to close.
            </DialogDescription>

            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 tabular-nums">
                  {activeIndex + 1} / {total}
                </span>
                <span className="text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
                  {item.type === "video" ? "Video" : "Photo"}
                </span>
              </div>
              <DialogClose
                type="button"
                aria-label="Close preview"
                title="Close (Esc)"
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
              >
                <X aria-hidden="true" className="size-4" strokeWidth={2.2} />
              </DialogClose>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black/60 p-3 sm:p-5">
              <div
                key={item._id}
                className="relative flex size-full animate-in items-center justify-center fade-in-0 duration-200"
              >
                {item.type === "video" ? (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    src={item.url}
                    className="max-h-[85vh] w-full max-w-full rounded-xl bg-black object-contain shadow-2xl"
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={item.filename || `${item.year} family memory`}
                    width={item.width ?? 1600}
                    height={item.height ?? 1200}
                    sizes="(max-width: 1280px) 100vw, 1152px"
                    style={{ maxHeight: "min(85vh, 100%)" }}
                    className="h-auto max-h-[85vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                  />
                )}
              </div>

              <button
                type="button"
                onClick={() => step(-1)}
                disabled={total < 2}
                aria-label="Previous memory"
                title="Previous (←)"
                className={cn(navButtonClass, "left-3 sm:left-4")}
              >
                <ChevronLeft
                  aria-hidden="true"
                  className="size-5"
                  strokeWidth={2.4}
                />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                disabled={total < 2}
                aria-label="Next memory"
                title="Next (→)"
                className={cn(navButtonClass, "right-3 sm:right-4")}
              >
                <ChevronRight
                  aria-hidden="true"
                  className="size-5"
                  strokeWidth={2.4}
                />
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

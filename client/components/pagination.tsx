"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
};

type PageToken = number | "ellipsis";

function getPageItems(currentPage: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  if (currentPage <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  } else if (currentPage >= totalPages - 2) {
    pages.add(totalPages - 3);
    pages.add(totalPages - 2);
    pages.add(totalPages - 1);
  }

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const items: PageToken[] = [];
  sorted.forEach((page, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined && page - previous > 1) {
      items.push("ellipsis");
    }
    items.push(page);
  });

  return items;
}

const navButtonClass =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-sky-100 bg-white/70 px-3.5 text-sm font-medium text-slate-600 shadow-sm backdrop-blur-sm transition-all duration-200 hover:bg-sky-50 hover:text-sky-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400/40 disabled:pointer-events-none disabled:opacity-40 dark:border-sky-400/15 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-sky-400/10 dark:hover:text-sky-300";

const pageButtonBase =
  "inline-flex size-9 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400/40";

const pageButtonInactive =
  "border border-transparent text-slate-600 hover:border-sky-100 hover:bg-white/70 hover:text-sky-700 dark:text-slate-300 dark:hover:border-sky-400/15 dark:hover:bg-slate-900/50 dark:hover:text-sky-300";

const pageButtonActive =
  "bg-linear-to-r from-teal-600 to-sky-600 text-white shadow-md shadow-teal-500/25 dark:from-teal-400 dark:to-sky-400 dark:text-slate-950 dark:shadow-sky-400/20";

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const pageItems = getPageItems(safeCurrentPage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex flex-wrap items-center justify-center gap-1.5 sm:gap-2", className)}
    >
      <button
        type="button"
        onClick={() => onPageChange(safeCurrentPage - 1)}
        disabled={safeCurrentPage <= 1}
        aria-label="Previous page"
        className={navButtonClass}
      >
        <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={2.4} />
        Previous
      </button>

      <div className="flex items-center gap-1 sm:gap-1.5">
        {pageItems.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="inline-flex size-9 select-none items-center justify-center text-sm font-medium text-muted-foreground"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === safeCurrentPage ? "page" : undefined}
              className={cn(
                pageButtonBase,
                item === safeCurrentPage
                  ? pageButtonActive
                  : pageButtonInactive,
              )}
            >
              {item}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(safeCurrentPage + 1)}
        disabled={safeCurrentPage >= totalPages}
        aria-label="Next page"
        className={navButtonClass}
      >
        Next
        <ChevronRight aria-hidden="true" className="size-4" strokeWidth={2.4} />
      </button>
    </nav>
  );
}

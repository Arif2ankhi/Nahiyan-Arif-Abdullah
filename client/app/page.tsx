import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  Baby,
  Bird,
  Clapperboard,
  Compass,
  Footprints,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Palette,
  Sparkles,
  Star,
} from "lucide-react";
import Link from "next/link";
import { HeroCarousel } from "@/components/hero-carousel";
import { CHAPTERS } from "@/lib/chapters";
import { cn } from "@/lib/utils";

type MemorySection = {
  href: string;
  badge: string;
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  glow: string;
};

const chapterDetails: Record<
  string,
  Pick<MemorySection, "description" | "icon" | "gradient" | "glow">
> = {
  "2021-22": {
    description: "Tiny hands, first giggles, and the sweetest beginnings.",
    icon: Baby,
    gradient:
      "from-rose-200 via-orange-100 to-amber-200 dark:from-rose-500/35 dark:via-orange-500/20 dark:to-amber-400/25",
    glow: "hover:shadow-rose-400/40 dark:hover:shadow-rose-500/20",
  },
  "2022-23": {
    description: "Wobbly walks, curious eyes, and a whole new world.",
    icon: Footprints,
    gradient:
      "from-teal-200 via-emerald-100 to-cyan-200 dark:from-teal-500/35 dark:via-emerald-500/20 dark:to-cyan-500/25",
    glow: "hover:shadow-teal-400/40 dark:hover:shadow-teal-500/20",
  },
  "2023-24": {
    description: "Every puddle, puzzle, and adventure in between.",
    icon: Compass,
    gradient:
      "from-sky-200 via-blue-100 to-indigo-200 dark:from-sky-500/35 dark:via-blue-500/20 dark:to-indigo-500/25",
    glow: "hover:shadow-sky-400/40 dark:hover:shadow-sky-500/20",
  },
  "2024-25": {
    description: "Endless questions, silly jokes, and bright little ideas.",
    icon: Lightbulb,
    gradient:
      "from-amber-200 via-yellow-100 to-orange-200 dark:from-amber-500/35 dark:via-yellow-500/20 dark:to-orange-500/25",
    glow: "hover:shadow-amber-400/40 dark:hover:shadow-amber-500/20",
  },
  "2025-26": {
    description: "Backpacks, new friends, and stories from every school day.",
    icon: GraduationCap,
    gradient:
      "from-emerald-200 via-lime-100 to-teal-200 dark:from-emerald-500/35 dark:via-lime-500/20 dark:to-teal-500/25",
    glow: "hover:shadow-emerald-400/40 dark:hover:shadow-emerald-500/20",
  },
  "2026-27": {
    description: "Bigger leaps, braver tries, and wings that keep on growing.",
    icon: Bird,
    gradient:
      "from-fuchsia-200 via-pink-100 to-purple-200 dark:from-fuchsia-500/35 dark:via-pink-500/20 dark:to-purple-500/25",
    glow: "hover:shadow-fuchsia-400/40 dark:hover:shadow-fuchsia-500/20",
  },
  "2027-30": {
    description: "Reaching high, shining bright, and writing the next chapter.",
    icon: Star,
    gradient:
      "from-indigo-200 via-violet-100 to-sky-200 dark:from-indigo-500/35 dark:via-violet-500/20 dark:to-sky-500/25",
    glow: "hover:shadow-indigo-400/40 dark:hover:shadow-indigo-500/20",
  },
};

const sections: MemorySection[] = [
  ...CHAPTERS.map(({ year, title }) => ({
    href: `/year/${year}`,
    badge: year.replace("-", "–"),
    title,
    ...chapterDetails[year]!,
  })),
  {
    href: "/family",
    badge: "Family",
    title: "Together Forever",
    description: "The hugs, celebrations, and people who make home.",
    icon: HeartHandshake,
    gradient:
      "from-pink-200 via-rose-100 to-orange-200 dark:from-pink-500/35 dark:via-rose-500/20 dark:to-orange-500/25",
    glow: "hover:shadow-pink-400/40 dark:hover:shadow-pink-500/20",
  },
  {
    href: "/creations",
    badge: "Little Creations",
    title: "Silly Masterpieces",
    description: "Block towers, wild drawings, crafts, and playful little faces.",
    icon: Palette,
    gradient:
      "from-amber-200 via-lime-100 to-emerald-200 dark:from-amber-500/35 dark:via-lime-500/20 dark:to-emerald-500/25",
    glow: "hover:shadow-amber-400/40 dark:hover:shadow-amber-500/20",
  },
  {
    href: "/videos",
    badge: "Videos",
    title: "Moving Moments",
    description: "Press play on the laughs, dances, and memories in motion.",
    icon: Clapperboard,
    gradient:
      "from-cyan-200 via-sky-100 to-emerald-200 dark:from-cyan-500/35 dark:via-sky-500/20 dark:to-emerald-500/25",
    glow: "hover:shadow-cyan-400/40 dark:hover:shadow-cyan-500/20",
  },
];

const CAROUSEL_COUNT = 8;

// Version each carousel URL by file content so a replaced photo (same file
// name) gets a fresh URL and bypasses stale browser / Next.js image caches.
function getCarouselSlides() {
  return Array.from({ length: CAROUSEL_COUNT }, (_, index) => {
    const number = index + 1;
    let version = "1";

    try {
      const file = path.join(
        process.cwd(),
        "public",
        "carousel",
        `${number}.jpg`,
      );
      version = createHash("sha1")
        .update(readFileSync(file))
        .digest("hex")
        .slice(0, 10);
    } catch {
      // Fall back to the plain URL if the image is unavailable at build time.
    }

    return {
      src: `/carousel/${number}.jpg?v=${version}`,
      alt: `Family memory ${number}`,
    };
  });
}

export default function HomePage() {
  return (
    <main className="flex-1">
      <HeroCarousel slides={getCarouselSlides()} />

      <section
        aria-labelledby="explore-memories"
        className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:pt-10 sm:pb-20"
      >
        <div className="mb-7 text-center sm:mb-9">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-white/70 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-teal-700 uppercase shadow-sm backdrop-blur-sm dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300">
            <Sparkles className="size-3.5 text-amber-500 dark:text-amber-300" />
            Pick a chapter
          </span>
          <h2
            id="explore-memories"
            className="mt-3 bg-linear-to-r from-teal-600 via-sky-600 to-indigo-600 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl dark:from-teal-300 dark:via-sky-300 dark:to-violet-300"
          >
            Explore Memories
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            From little arrival to rising star, pick a colorful card and wander
            through the moments that make up our family story.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(({ icon: Icon, ...section }) => (
            <Link
              key={section.href}
              href={section.href}
              className={cn(
                "group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-3xl border border-white/70 bg-linear-to-br p-5 shadow-lg shadow-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-400/50 sm:min-h-48",
                section.gradient,
                section.glow,
                "dark:border-white/10 dark:shadow-slate-950/30",
              )}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-white/45 blur-2xl transition-transform duration-500 group-hover:scale-125 dark:bg-white/10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -left-8 size-32 rounded-full bg-white/30 blur-2xl dark:bg-white/5"
              />

              <div className="relative flex items-center justify-between">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white/75 text-slate-800 shadow-sm ring-1 ring-white/70 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 dark:bg-white/10 dark:text-white dark:ring-white/10">
                  <Icon className="size-5" strokeWidth={2.2} />
                </span>
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-white/50 text-slate-700 shadow-sm ring-1 ring-white/60 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-white/80 group-hover:text-slate-900 dark:bg-white/10 dark:text-white/80 dark:ring-white/10 dark:group-hover:bg-white/20 dark:group-hover:text-white">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>

              <div className="relative mt-6">
                <span className="inline-flex items-center rounded-full bg-white/60 px-2.5 py-0.5 text-[11px] font-bold tracking-[0.14em] text-slate-700 uppercase ring-1 ring-white/60 backdrop-blur-sm dark:bg-white/10 dark:text-white/80 dark:ring-white/10">
                  {section.badge}
                </span>
                <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {section.title}
                </h3>
                <p className="mt-1 text-sm leading-snug font-medium text-slate-700/85 dark:text-white/75">
                  {section.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

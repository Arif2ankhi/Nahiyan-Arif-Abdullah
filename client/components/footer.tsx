import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";

const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/family", label: "Family" },
  { href: "/creations", label: "Little Creations" },
  { href: "/videos", label: "Videos" },
  { href: "/upload", label: "Upload a memory" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-sky-100/80 bg-linear-to-b from-white/70 via-sky-50/70 to-rose-50/70 backdrop-blur-md dark:border-sky-400/10 dark:from-slate-950/70 dark:via-slate-950/85 dark:to-indigo-950/60">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-[linear-gradient(90deg,transparent_0%,#2dd4bf_20%,#38bdf8_45%,#a78bfa_70%,#fb7185_88%,transparent_100%)] opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-20 size-64 rounded-full bg-teal-300/25 blur-3xl dark:bg-teal-400/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-28 size-72 rounded-full bg-rose-300/25 blur-3xl dark:bg-fuchsia-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200/30 blur-3xl dark:bg-violet-500/10"
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-6 sm:pt-12">
        <div className="grid gap-8 md:grid-cols-[1.35fr_0.7fr_1fr] md:gap-10">
          <div>
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 via-sky-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                <Sparkles className="size-5" strokeWidth={2.2} />
              </span>
              <span>
                <span className="block bg-linear-to-r from-teal-600 via-sky-600 to-indigo-600 bg-clip-text text-lg font-extrabold tracking-tight text-transparent dark:from-teal-300 dark:via-sky-300 dark:to-violet-300">
                  Nahiyan Arif Abdullah
                </span>
                <span className="block text-[10px] font-bold tracking-[0.22em] text-muted-foreground uppercase">
                  Family Memories Archive
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Every giggle, first step, and warm hug — tucked safely into one
              colorful little corner of the internet.
            </p>

            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-rose-200/70 bg-white/60 px-3 py-1 text-xs font-medium text-rose-600 shadow-sm backdrop-blur-sm dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300">
              <Heart
                aria-hidden="true"
                className="size-3.5 fill-rose-400 text-rose-400"
              />
              Made with love for our family
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="text-[11px] font-bold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-300">
              Explore
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-muted-foreground transition-colors duration-200 hover:text-teal-700 dark:hover:text-teal-300"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-teal-400/70 transition-all duration-200 group-hover:w-3"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Chapters">
            <h2 className="text-[11px] font-bold tracking-[0.2em] text-indigo-700 uppercase dark:text-indigo-300">
              Chapters
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
              {CHAPTERS.map((chapter) => (
                <li key={chapter.year}>
                  <Link
                    href={`/year/${chapter.year}`}
                    className="group -mx-2 block rounded-xl px-2 py-1 transition-colors duration-200 hover:bg-white/70 dark:hover:bg-white/5"
                  >
                    <span className="block font-mono text-[10px] font-medium text-muted-foreground">
                      {chapter.year}
                    </span>
                    <span className="block text-xs font-semibold text-slate-700 transition-colors duration-200 group-hover:text-sky-700 dark:text-slate-200 dark:group-hover:text-sky-300">
                      {chapter.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-9 flex flex-col items-center justify-between gap-2 border-t border-sky-100/80 pt-5 text-xs text-muted-foreground sm:flex-row dark:border-sky-400/10">
          <p className="inline-flex items-center gap-1.5 font-medium">
            <Heart
              aria-hidden="true"
              className="size-3.5 fill-rose-400/80 text-rose-400"
            />
            Family memories, kept close.
          </p>
          <p>
            © {new Date().getFullYear()} Nahiyan Arif Abdullah · Little moments,
            big smiles.
          </p>
        </div>
      </div>
    </footer>
  );
}

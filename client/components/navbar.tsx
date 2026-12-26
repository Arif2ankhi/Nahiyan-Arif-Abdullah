"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Upload } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { CHAPTERS, getChapter } from "@/lib/chapters";
import { cn } from "@/lib/utils";

const pillBase =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-all duration-200 hover:bg-sky-100/70 hover:text-sky-700 sm:px-3.5 sm:text-sm dark:hover:bg-sky-400/10 dark:hover:text-sky-300";

const pillActive =
  "bg-linear-to-r from-teal-600 to-sky-600 font-semibold text-white shadow-md shadow-teal-500/25 hover:text-white dark:from-teal-400 dark:to-sky-400 dark:text-slate-950 dark:shadow-sky-400/20 dark:hover:text-slate-950";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const activeChapter = pathname.startsWith("/year/")
    ? getChapter(pathname.split("/")[2] ?? "")
    : undefined;

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 shadow-[0_10px_30px_-22px_rgba(14,116,144,0.35)] backdrop-blur-md supports-[backdrop-filter]:bg-white/70 dark:bg-slate-950/80 dark:shadow-[0_10px_30px_-22px_rgba(45,212,191,0.3)] dark:supports-[backdrop-filter]:bg-slate-950/75">
      <div className="relative flex min-h-16 flex-col items-center justify-center gap-1.5 px-3 py-2.5 sm:block sm:px-4 sm:py-0">
        <Link
          href="/"
          className="bg-linear-to-r from-teal-500 via-sky-500 to-indigo-500 bg-clip-text text-base font-bold tracking-tight text-transparent transition-[filter] hover:brightness-110 sm:absolute sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:text-xl dark:from-teal-300 dark:via-sky-300 dark:to-violet-300"
        >
          Nahiyan Arif Abdullah
        </Link>

        <div className="flex w-full items-center justify-end gap-1 sm:absolute sm:top-1/2 sm:right-4 sm:w-auto sm:-translate-y-1/2">
          <ThemeToggle />
          {session && (
            <span
              title={session.user.name}
              className="hidden max-w-36 truncate px-1.5 text-sm font-medium text-slate-600 sm:inline-block dark:text-slate-300"
            >
              {session.user.name}
            </span>
          )}
          {session ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="rounded-full px-3 text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
            >
              Sign Out
            </Button>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "rounded-full px-3 text-slate-600 hover:bg-sky-50 hover:text-sky-700 dark:text-slate-300 dark:hover:bg-sky-400/10 dark:hover:text-sky-300",
                )}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "rounded-full bg-linear-to-r from-teal-500 to-sky-500 px-4 text-white shadow-md shadow-teal-500/25 hover:from-teal-600 hover:to-sky-600 hover:text-white dark:from-teal-400 dark:to-sky-400 dark:text-slate-950 dark:shadow-sky-500/20 dark:hover:from-teal-300 dark:hover:to-sky-300 dark:hover:text-slate-950",
                )}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>

      <nav
        aria-label="Main navigation"
        className="border-t border-sky-100/70 bg-white/40 dark:border-sky-400/10 dark:bg-slate-900/30"
      >
        <ul className="flex flex-wrap items-center justify-center gap-x-0.5 gap-y-1 px-2 py-2 sm:gap-x-1">
          <li>
            <Link
              href="/"
              aria-current={isActive("/") ? "page" : undefined}
              className={cn(pillBase, isActive("/") && pillActive)}
            >
              Home
            </Link>
          </li>

          <li>
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  pillBase,
                  "group cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-teal-400/40 data-[popup-open]:bg-sky-100/70 data-[popup-open]:text-sky-700 dark:data-[popup-open]:bg-sky-400/10 dark:data-[popup-open]:text-sky-300",
                  activeChapter &&
                    cn(
                      pillActive,
                      "data-[popup-open]:bg-linear-to-r data-[popup-open]:from-teal-600 data-[popup-open]:to-sky-600 data-[popup-open]:text-white dark:data-[popup-open]:from-teal-400 dark:data-[popup-open]:to-sky-400 dark:data-[popup-open]:text-slate-950",
                    ),
                )}
              >
                Chapters
                <ChevronDown
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-200 group-data-[popup-open]:rotate-180"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="center"
                sideOffset={10}
                className="w-72 rounded-2xl border border-sky-100/80 bg-white/95 p-2 shadow-xl shadow-sky-500/10 backdrop-blur-md dark:border-sky-400/15 dark:bg-slate-900/95"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2.5 pt-1 pb-1.5 text-[11px] font-bold tracking-[0.18em] text-teal-700 uppercase dark:text-teal-300">
                    Chapters
                  </DropdownMenuLabel>
                  {CHAPTERS.map((chapter) => {
                    const active = activeChapter?.year === chapter.year;

                    return (
                      <DropdownMenuItem
                        key={chapter.year}
                        onClick={() => router.push(`/year/${chapter.year}`)}
                        className={cn(
                          "cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-sm focus:bg-sky-50 focus:text-sky-800 dark:focus:bg-sky-400/10 dark:focus:text-sky-200",
                          active &&
                            "bg-linear-to-r from-teal-50 to-sky-50 font-semibold text-sky-800 dark:from-teal-400/15 dark:to-sky-400/10 dark:text-sky-200",
                        )}
                      >
                        <span className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs font-medium text-muted-foreground">
                            {chapter.year}
                          </span>
                          <span>{chapter.title}</span>
                        </span>
                        {active && (
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full bg-teal-500"
                          />
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>

          <li>
            <Link
              href="/family"
              aria-current={isActive("/family") ? "page" : undefined}
              className={cn(pillBase, isActive("/family") && pillActive)}
            >
              Family
            </Link>
          </li>

          <li>
            <Link
              href="/creations"
              aria-current={isActive("/creations") ? "page" : undefined}
              className={cn(pillBase, isActive("/creations") && pillActive)}
            >
              Little Creations
            </Link>
          </li>

          <li>
            <Link
              href="/videos"
              aria-current={isActive("/videos") ? "page" : undefined}
              className={cn(pillBase, isActive("/videos") && pillActive)}
            >
              Videos
            </Link>
          </li>

          {session && (
            <li>
              <Link
                href="/upload"
                aria-current={isActive("/upload") ? "page" : undefined}
                className={cn(
                  pillBase,
                  "border border-teal-500/30 bg-teal-50/70 text-teal-700 hover:border-teal-500/50 hover:bg-teal-100/70 hover:text-teal-800 dark:border-teal-400/25 dark:bg-teal-400/10 dark:text-teal-300 dark:hover:bg-teal-400/20 dark:hover:text-teal-200",
                  isActive("/upload") &&
                    cn(pillActive, "border-transparent"),
                )}
              >
                <Upload aria-hidden="true" className="size-3.5" />
                Upload
              </Link>
            </li>
          )}
        </ul>
      </nav>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-[linear-gradient(90deg,transparent_0%,#2dd4bf_25%,#38bdf8_50%,#a78bfa_75%,transparent_100%)] opacity-70 dark:opacity-80"
      />
    </header>
  );
}

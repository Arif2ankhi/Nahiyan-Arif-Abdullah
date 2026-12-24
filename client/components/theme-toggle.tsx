"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle day/night theme"
      title="Toggle day/night theme"
      className="rounded-full text-slate-600 hover:bg-amber-100/80 hover:text-amber-600 dark:text-sky-300 dark:hover:bg-sky-400/10 dark:hover:text-sky-200"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </Button>
  );
}

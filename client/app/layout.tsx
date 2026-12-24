import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Nahiyan Arif Abdullah — Family Memories Archive",
    template: "%s | Nahiyan Arif Abdullah",
  },
  description: "A personal archive of family photos and videos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar />
          {children}
          <footer className="border-t border-sky-100/80 bg-white/40 py-6 text-center text-xs font-medium text-slate-500 backdrop-blur-sm dark:border-sky-400/10 dark:bg-slate-950/30 dark:text-slate-400">
            Family memories, kept close.
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}

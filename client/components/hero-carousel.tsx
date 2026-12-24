"use client";

import { useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import { Sparkles } from "lucide-react";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export type CarouselSlide = {
  src: string;
  alt: string;
};

export function HeroCarousel({ slides }: { slides: CarouselSlide[] }) {
  const autoplay = useRef(
    Autoplay({ delay: 3500, stopOnInteraction: false }),
  );

  return (
    <section aria-label="Family memories">
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-2 sm:pt-8 sm:pb-3">
        <div className="rounded-[2rem] bg-linear-to-br from-teal-400/80 via-sky-400/70 to-violet-400/80 p-[2px] shadow-[0_24px_70px_-24px_rgba(13,148,136,0.5),0_8px_30px_-12px_rgba(56,189,248,0.35)] dark:from-teal-400/70 dark:via-sky-400/60 dark:to-violet-400/70 dark:shadow-[0_0_80px_-20px_rgba(45,212,191,0.5),0_0_40px_-18px_rgba(139,92,246,0.4)]">
          <div className="relative overflow-hidden rounded-[calc(2rem-2px)] bg-slate-900">
            <Carousel opts={{ loop: true }} plugins={[autoplay.current]}>
              <CarouselContent>
                {slides.map((slide, index) => (
                  <CarouselItem key={slide.src}>
                    <div className="relative aspect-[4/3] w-full bg-slate-900 sm:aspect-[16/9]">
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        preload={index === 0}
                        sizes="(max-width: 1152px) 100vw, 1152px"
                        className="object-cover"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious
                variant="ghost"
                className="top-3 bottom-auto left-3 z-20 my-0 size-10 translate-y-0 border-0 bg-linear-to-br from-teal-500 to-sky-500 text-white shadow-lg shadow-slate-950/35 ring-2 ring-white/70 backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-transparent hover:from-teal-400 hover:to-sky-400 hover:text-white active:scale-95 disabled:opacity-40 dark:ring-white/25 sm:top-1/2 sm:left-5 sm:size-11 sm:-translate-y-1/2"
              />
              <CarouselNext
                variant="ghost"
                className="top-3 right-3 bottom-auto z-20 my-0 size-10 translate-y-0 border-0 bg-linear-to-br from-teal-500 to-sky-500 text-white shadow-lg shadow-slate-950/35 ring-2 ring-white/70 backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-transparent hover:from-teal-400 hover:to-sky-400 hover:text-white active:scale-95 disabled:opacity-40 dark:ring-white/25 sm:top-1/2 sm:right-5 sm:size-11 sm:-translate-y-1/2"
              />
            </Carousel>

            <div className="pointer-events-none absolute inset-0 z-10 flex items-end bg-linear-to-t from-slate-950/90 via-slate-950/35 to-transparent p-4 sm:p-8">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-white uppercase shadow-sm backdrop-blur-md">
                  <Sparkles className="size-3.5 text-amber-300" />
                  Family Memories Archive
                </span>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(2,6,23,0.55)] sm:text-4xl">
                  Nahiyan Arif Abdullah
                </h1>
                <p className="mt-1 text-sm font-medium text-sky-100/90 sm:text-base">
                  Little moments, big smiles, and a whole lot of family love.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export type Chapter = {
  year: string;
  title: string;
};

export const CHAPTERS: Chapter[] = [
  { year: "2021-22", title: "Little Arrival" },
  { year: "2022-23", title: "First Steps" },
  { year: "2023-24", title: "Tiny Explorer" },
  { year: "2024-25", title: "Curious Mind" },
  { year: "2025-26", title: "School Days" },
  { year: "2026-27", title: "Growing Wings" },
  { year: "2027-30", title: "Rising Star" },
];

export function getChapter(year: string) {
  return CHAPTERS.find((chapter) => chapter.year === year);
}

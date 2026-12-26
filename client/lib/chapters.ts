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

export function getCurrentChapterYear(date = new Date()) {
  const currentYear = date.getFullYear();
  const chapter = [...CHAPTERS]
    .reverse()
    .find((entry) => Number(entry.year.slice(0, 4)) <= currentYear);

  return chapter?.year ?? CHAPTERS[0]?.year ?? "2021-22";
}

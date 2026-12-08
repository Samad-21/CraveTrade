import extracted from "./generated/manuscript.json";
import type { Lesson, Indicator, GlossaryTerm } from "./types";

export const lessons = extracted.lessons as Lesson[];
export const indicators = extracted.indicators as Indicator[];
export const glossary = extracted.glossary as GlossaryTerm[];

export function getLesson(slug: string) {
  return lessons.find((lesson) => lesson.slug === slug);
}

export function getIndicator(slug: string) {
  return indicators.find((indicator) => indicator.slug === slug);
}

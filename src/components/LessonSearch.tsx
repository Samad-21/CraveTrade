"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Lesson } from "@/content/types";

export function LessonSearch({ lessons }: { lessons: Lesson[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return lessons;
    return lessons.filter((lesson) => [lesson.title, lesson.definition, lesson.coreConcepts, lesson.glossaryTerms.join(" ")].join(" ").toLowerCase().includes(needle));
  }, [lessons, query]);
  return <>
    <input className="search" type="search" aria-label="Search lessons" placeholder="Search lesson titles or concepts…" value={query} onChange={(event) => setQuery(event.target.value)} />
    <p className="result-count" aria-live="polite">{filtered.length} lesson{filtered.length === 1 ? "" : "s"} found</p>
    <div className="lesson-list">{filtered.map((lesson) => <Link className="lesson-link" href={`/lessons/${lesson.slug}`} key={lesson.slug}><span><b>{lesson.id}</b> — {lesson.title}</span><span>Phase {lesson.phaseIndex} →</span></Link>)}</div>
  </>;
}

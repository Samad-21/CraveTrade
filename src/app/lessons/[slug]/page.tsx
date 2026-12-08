import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ResourceContent } from "@/components/ResourceContent";
import { lessons, getLesson } from "@/content/content";

export function generateStaticParams() {
  return lessons.map((lesson) => ({ slug: lesson.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const lesson = getLesson(params.slug);
  return { title: lesson?.title ?? "Lesson", description: lesson?.definition };
}

export default function LessonPage({ params }: { params: { slug: string } }) {
  const lesson = getLesson(params.slug);
  if (!lesson) notFound();
  const index = lessons.findIndex((item) => item.slug === lesson.slug);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  return <PageShell><div className="container lesson-layout">
    <aside className="toc" aria-label="Table of contents"><b>On this page</b><a href="#definition">Definition</a><a href="#concepts">Core concepts</a><a href="#practice">Professional insight</a></aside>
    <article>
      <header className="lesson-header"><span className="eyebrow">Phase {lesson.phaseIndex} · {lesson.phase}</span><h1>{lesson.title}</h1><div className="lesson-meta"><span className="badge">{lesson.id}</span></div></header>
      <ResourceContent blocks={lesson.contentBlocks} title={lesson.title} resourceKind="lesson"/>
      <div className="notice danger"><strong>Risk reminder:</strong> This concept is an analytical framework, not a prediction or guarantee. Confirm methodology, costs, invalidation, and execution conditions before exposure.</div>
      <nav className="pager" aria-label="Lesson navigation">{previous ? <Link href={`/lessons/${previous.slug}`}><small>Previous</small><br/>{previous.title}</Link> : <span/>}{next ? <Link href={`/lessons/${next.slug}`}><small>Next</small><br/>{next.title}</Link> : <Link href="/curriculum"><small>Complete</small><br/>Curriculum</Link>}</nav>
    </article>
  </div></PageShell>;
}

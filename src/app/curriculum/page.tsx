import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { LessonSearch } from "@/components/LessonSearch";
import { lessons } from "@/content/content";
import { phases } from "@/content/curriculum";

export default function CurriculumPage() {
  return <PageShell><section className="section"><div className="container">
    <span className="eyebrow">Curriculum map</span><h1>Smart Money Concepts curriculum</h1>
    <div className="phase-grid">{phases.map((phase) => {
      const items = lessons.filter((lesson) => lesson.phaseIndex === phase.index);
      return <details className="card phase-card" id={`phase-${phase.index}`} key={phase.index}>
        <summary className="phase-summary">
          <span className="badge">Phase {phase.index}</span>
          <h2>{phase.name}</h2>
          <p>{phase.description}</p>
          <strong>{items.length} lessons</strong>
          <span className="phase-toggle"><span className="phase-closed">Show lessons</span><span className="phase-open">Hide lessons</span> <span aria-hidden="true">⌄</span></span>
        </summary>
        <ol className="phase-lessons" aria-label={`Phase ${phase.index} lessons`}>
          {items.map((lesson) => <li key={lesson.slug}>
            <Link className="lesson-link" href={`/lessons/${lesson.slug}`}>
              <span><b>{lesson.id}</b> — {lesson.title}</span><span aria-hidden="true">Open lesson →</span>
            </Link>
          </li>)}
        </ol>
      </details>;
    })}</div>
    <section className="section" style={{paddingBottom:0}}><h2>All lessons</h2><LessonSearch lessons={lessons}/></section>
  </div></section></PageShell>;
}

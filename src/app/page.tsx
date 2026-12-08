import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { lessons } from "@/content/content";
import { phases } from "@/content/curriculum";

export default function HomePage() {
  return (
    <PageShell>
      <section className="hero"><div className="container">
        <span className="eyebrow">Educational market framework</span>
        <h1>Read structure. Map liquidity. Protect risk.</h1>
        <p>CraveTrade organizes Smart Money Concepts into a transparent, manuscript-derived curriculum for analytical study — with no promises of results and no invented performance history.</p>
        <div className="actions"><Link className="button primary" href="/curriculum">Explore 38 lessons</Link><Link className="button" href="/indicators">View 12 indicators</Link></div>
      </div></section>
      <section className="section"><div className="container">
        <span className="eyebrow">Curriculum</span><h2>Progress through nine structured phases</h2>
        <div className="phase-grid">{phases.map((phase) => <Link className="card phase-card" href="/curriculum" key={phase.index}><span className="badge">Phase {phase.index}</span><h3>{phase.name}</h3><p>{phase.description}</p><strong>{phase.count} resources</strong></Link>)}</div>
      </div></section>
      <section className="section"><div className="container">
        <div className="notice"><strong>Educational notice.</strong> Examples are synthetic. Results are not guaranteed. The manuscript&apos;s model C–E letter mapping and exact CRT invalidation rules remain unverified and are not published as confirmed methodology.</div>
      </div></section>
    </PageShell>
  );
}

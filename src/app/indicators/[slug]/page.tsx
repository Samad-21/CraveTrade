import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ResourceContent } from "@/components/ResourceContent";
import { indicators, getIndicator } from "@/content/content";

export function generateStaticParams() {
  return indicators.map((indicator) => ({ slug: indicator.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = getIndicator(slug);
  return { title: item?.name ?? "Indicator", description: item?.definition };
}

export default async function IndicatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getIndicator(slug);
  if (!item) notFound();
  const index = indicators.findIndex((entry) => entry.slug === item.slug);
  const previous = indicators[index - 1];
  const next = indicators[index + 1];
  return <PageShell><div className="container lesson-layout">
    <aside className="toc"><b>Indicator sections</b><a href="#definition">Definition</a><a href="#formula">Core concepts and calculation</a><a href="#limits">Limitations</a></aside>
    <article>
      <header className="lesson-header"><span className="eyebrow">Indicator Library</span><h1>{item.name}</h1><div className="lesson-meta"><span className="badge">{item.id}</span></div></header>
      <ResourceContent blocks={item.contentBlocks} title={item.name} resourceKind="indicator"/>
      <div className="notice"><strong>Indicator context:</strong> Derived values depend on source data, parameters, smoothing, and venue conventions. An indicator reading is not an instruction to trade.</div>
      <nav className="pager" aria-label="Indicator navigation">{previous ? <Link href={`/indicators/${previous.slug}`}><small>Previous</small><br/>{previous.name}</Link> : <span/>}{next ? <Link href={`/indicators/${next.slug}`}><small>Next</small><br/>{next.name}</Link> : <Link href="/indicators"><small>Library</small><br/>All indicators</Link>}</nav>
    </article>
  </div></PageShell>;
}

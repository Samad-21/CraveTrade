"use client";
import { useMemo, useState } from "react";
import type { GlossaryTerm } from "@/content/types";

export function GlossarySearch({ terms }: { terms: GlossaryTerm[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => terms.filter((item) => `${item.term} ${item.definition}`.toLowerCase().includes(query.toLowerCase())), [terms, query]);
  return <>
    <input className="search" type="search" aria-label="Search glossary" placeholder="Search terms…" value={query} onChange={(event) => setQuery(event.target.value)} />
    <p className="result-count" aria-live="polite">{filtered.length} terms</p>
    <div className="glossary-grid">{filtered.map((item) => <article className="glossary-item" key={item.term}><strong>{item.term}</strong><span>{item.definition}</span></article>)}</div>
  </>;
}

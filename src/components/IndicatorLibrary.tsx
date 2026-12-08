"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Indicator } from "@/content/types";

export function IndicatorLibrary({ indicators }: { indicators: Indicator[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    return indicators.filter((item) => [item.name, item.definition, item.coreConcepts].join(" ").toLowerCase().includes(needle));
  }, [indicators, query]);
  return <>
    <input className="search" type="search" aria-label="Search indicators" placeholder="Search indicators or formulas…" value={query} onChange={(event) => setQuery(event.target.value)} />
    <p className="result-count" aria-live="polite">{filtered.length} indicator resources</p>
    <div className="grid">{filtered.map((item) => <Link className="card" href={`/indicators/${item.slug}`} key={item.slug}><span className="badge">{item.id}</span><h3>{item.name}</h3><p>{item.definition}</p><strong>View resource →</strong></Link>)}</div>
  </>;
}

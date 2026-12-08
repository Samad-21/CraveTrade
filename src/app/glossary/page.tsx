import { PageShell } from "@/components/PageShell";
import { GlossarySearch } from "@/components/GlossarySearch";
import { glossary } from "@/content/content";

export default function GlossaryPage() {
  return <PageShell><section className="section"><div className="container"><span className="eyebrow">Reference</span><h1>Glossary</h1><GlossarySearch terms={glossary}/></div></section></PageShell>;
}

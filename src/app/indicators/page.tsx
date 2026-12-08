import { PageShell } from "@/components/PageShell";
import { IndicatorLibrary } from "@/components/IndicatorLibrary";
import { indicators } from "@/content/content";

export default function IndicatorsPage() {
  return <PageShell><section className="section"><div className="container"><span className="eyebrow">Reference library</span><h1>Indicator resources</h1><p className="notice">These references explain indicator calculations and limitations. They do not provide live signals or buy/sell recommendations.</p><div style={{height:20}}/><IndicatorLibrary indicators={indicators}/></div></section></PageShell>;
}

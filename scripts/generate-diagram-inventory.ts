import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { diagramManifest, type DiagramDefinition } from "../src/content/diagram-manifest";
import { calculateIndicator } from "../src/content/indicator-calculations";
import { indicators, lessons } from "../src/content/content";
import { buildSyntheticCandles } from "../src/content/synthetic-ohlc";

const screenshotDirectory = join("screenshots", "diagram-captures");
const previousDedicated: Record<string, string> = {
  "0.3": "swing-points",
  "1.1": "market-structure",
  "1.2": "break-of-structure",
  "1.3": "change-of-character",
  "1.5": "protected-swing",
  "2.2": "equal-extremes",
  "2.4": "liquidity-sweep",
  "4.3": "amd-cycle",
  "5.3": "poi-structure-shift",
};
const openQuestions: Record<string, string> = {
  "0.4": "Risk-size example is illustrative; instrument multiplier, contract size, costs and currency conversion need instrument-specific review.",
  "1.2": "Close-confirmation is the course convention; confirm mentor approval before treating it as universal.",
  "1.5": "Protected-swing confirmation criteria are course-specific; mentor review remains appropriate.",
  "2.3": "Session and prior-day boundaries vary by venue and timezone.",
  "3.1": "Order-block boundaries and qualification rules vary by methodology.",
  "3.3": "Breaker terminology and exact candle boundaries require course-specific confirmation.",
  "3.4": "Mitigation-block terminology is not standardized; confirm the course definition.",
  "3.5": "Rejection/propulsion definitions and boundaries require mentor confirmation.",
  "3.6": "Verify that the 0.618–0.786 OTE convention matches the mentor's intended definition.",
  "4.1": "New York session examples need daylight-saving conversion; verify mentor-preferred windows.",
  "4.2": "The windows follow manuscript examples; confirm exact timezone and qualification rules.",
  "5.4": "C/D/E labels and CRT invalidation are explicitly provisional in the manuscript; mentor review is required.",
  "IND-09": "VWAP availability and reset depend on venue-specific volume data; spot-FX volume is not consolidated.",
};

function priorAssignment(id: string) {
  if (previousDedicated[id]) return previousDedicated[id];
  if (id.startsWith("IND-")) return "Generic structural-reference fallback";
  const phase = Number(id.split(".")[0]);
  if (phase === 2) return "Generic liquidity fallback";
  if (phase === 3) return "Generic POI-zone fallback";
  return "Generic structural-reference fallback";
}

function validatePriceMoves(moves: number[], wicks?: { upper?: number[]; lower?: number[] }) {
  const candles = buildSyntheticCandles(moves, 100, wicks);
  if (!candles.length || candles.some((bar, index) =>
    bar.low > bar.open || bar.open > bar.high || bar.low > bar.close || bar.close > bar.high
    || (index > 0 && bar.open !== candles[index - 1].close))) {
    throw new Error("OHLC generation failed");
  }
  return candles.length;
}

function mathStatus(definition: DiagramDefinition) {
  if (definition.kind === "price") return `PASS — ${validatePriceMoves(definition.moves, definition.wicks)} OHLC bars; open/high/low/close invariants checked`;
  if (definition.kind === "comparison") {
    const count = definition.panels.reduce((total, panel) => total + validatePriceMoves(panel.moves, panel.wicks), 0);
    return `PASS — ${definition.panels.length} distinct charts, ${count} valid OHLC bars`;
  }
  if (definition.kind === "time-window-setup") return `PASS — ${validatePriceMoves(definition.setup.moves)} valid OHLC bars`;
  if (definition.kind !== "indicator") return "N/A — conceptual timeline, flow or checklist; no market series is asserted";

  const result = calculateIndicator(definition);
  if (result.bars.some((bar) => bar.low > bar.open || bar.open > bar.high || bar.low > bar.close || bar.close > bar.high || bar.volume <= 0)) {
    throw new Error(`Synthetic OHLCV validation failed for ${definition.method}`);
  }
  if (result.series.some((series) => series.values.some((value) => value !== null && !Number.isFinite(value)))) {
    throw new Error(`Indicator series contains a non-finite value for ${definition.method}`);
  }
  return `PASS — ${definition.method} recalculated from ${result.bars.length} unique synthetic OHLCV bars`;
}

function resourceTitle(id: string) {
  const lesson = lessons.find((item) => item.id === id);
  if (lesson) return lesson.title;
  const indicator = indicators.find((item) => item.id === id);
  if (indicator) return indicator.name;
  throw new Error(`Resource title not found: ${id}`);
}

function screenshotStatus(id: string) {
  const filename = `${id.toLowerCase().replace(".", "-")}.png`;
  return existsSync(join(screenshotDirectory, filename))
    ? `PASS — rendered production-page figure screenshot: \`${filename}\``
    : "PENDING — screenshot not found; run the exported-page Playwright capture";
}

const rows = Object.entries(diagramManifest).map(([id, definition]) => {
  const title = resourceTitle(id).replace(/\|/g, "\\|");
  const purpose = definition.purpose.replace(/\|/g, "\\|");
  const outstanding = (openQuestions[id] ?? "No diagram-specific issue recorded; overall professional content review remains pending.").replace(/\|/g, "\\|");
  return `| ${id} | ${title} | ${priorAssignment(id)} | ${id} · ${definition.kind} | ${purpose} | ${mathStatus(definition)} | ${screenshotStatus(id)} | ${outstanding} |`;
});

const document = [
  "# Educational diagram inventory",
  "",
  "This inventory covers every SMC lesson and indicator resource. Visual status is derived from screenshots captured by Playwright against the production static export in `screenshots/diagram-captures/`. A status is not a substitute for professional subject-matter review.",
  "",
  `Assigned diagrams: ${rows.length} (38 lessons, 12 indicators).`,
  "",
  "| Resource ID | Resource title | Previous diagram assignment | Replacement assignment | Educational purpose | Mathematical validation | Visual validation | Outstanding issues |",
  "| --- | --- | --- | --- | --- | --- | --- | --- |",
  ...rows,
  "",
  "All candles are generated from resource-specific close movements with OHLC-consistent bodies and wicks. Indicator series are recalculated from distinct synthetic OHLCV datasets. Synthetic diagrams are not historical market data or trading signals.",
  "",
].join("\n");

writeFileSync("DIAGRAM_INVENTORY.md", document, "utf8");
console.log(`Wrote DIAGRAM_INVENTORY.md with ${rows.length} resource entries.`);

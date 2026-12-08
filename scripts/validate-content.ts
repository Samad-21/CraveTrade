import { lessons, indicators, glossary } from "../src/content/content";
import { diagramManifest, expectedResourceDiagramCount, type DiagramDefinition } from "../src/content/diagram-manifest";
import { calculateIndicator, makeSyntheticOhlcv } from "../src/content/indicator-calculations";
import manuscript from "../src/content/generated/manuscript.json";
import { buildSyntheticCandles } from "../src/content/synthetic-ohlc";

function fail(message: string): never { throw new Error(message); }

const expectedIds = new Set([...lessons, ...indicators].map((resource) => resource.id));
const assignedIds = Object.keys(diagramManifest);
if (assignedIds.length !== expectedResourceDiagramCount) {
  fail(`Expected ${expectedResourceDiagramCount} diagram assignments, found ${assignedIds.length}`);
}
for (const id of expectedIds) {
  if (!(id in diagramManifest)) fail(`Missing explicit diagram assignment for ${id}`);
}
for (const id of assignedIds) {
  if (!expectedIds.has(id)) fail(`Unassigned diagram manifest entry: ${id}`);
}

function validateResources(resources: (typeof lessons[number] | typeof indicators[number])[], kind: string) {
  const slugs = new Set<string>();
  const identifiers = new Set<string>();
  for (const resource of resources) {
    if (slugs.has(resource.slug)) fail(`Duplicate ${kind} slug: ${resource.slug}`);
    if (identifiers.has(resource.id)) fail(`Duplicate ${kind} identifier: ${resource.id}`);
    slugs.add(resource.slug);
    identifiers.add(resource.id);
    if (!resource.contentBlocks.length) fail(`Missing educational content: ${resource.id}`);
    for (const field of ["definition", "coreConcepts", "insightsAndMistakes"] as const) {
      if (!resource[field]) fail(`Missing ${field}: ${resource.id}`);
    }
    for (const block of resource.contentBlocks) {
      if (block.kind === "text" && (!block.label || !block.text || /placeholder|lorem ipsum/i.test(block.text))) {
        fail(`Invalid educational text block: ${resource.id}`);
      }
      if (block.kind === "diagram" && !(block.variant in diagramManifest)) {
        fail(`Unknown illustration for ${resource.id}: ${block.variant}`);
      }
    }
    const assigned = resource.contentBlocks.filter((block) => block.kind === "diagram");
    if (assigned.length !== 1 || assigned[0]?.kind !== "diagram" || assigned[0].variant !== resource.id) {
      fail(`Expected one explicit resource-specific diagram for ${resource.id}`);
    }
    for (const internalField of ["sourceParagraphs", "sourceReference", "reviewStatus", "figureIds", "formula"]) {
      if (internalField in resource) fail(`Internal field ${internalField} leaked into public ${kind} content: ${resource.id}`);
    }
  }
}

validateResources(lessons, "lesson");
validateResources(indicators, "indicator");

if (lessons.length !== 38) fail(`Expected 38 lessons, found ${lessons.length}`);
if (indicators.length !== 12) fail(`Expected 12 indicators, found ${indicators.length}`);
const expectedPhaseCounts = [4, 7, 5, 7, 4, 5, 2, 3, 1];
expectedPhaseCounts.forEach((count, phaseIndex) => {
  const actual = lessons.filter((lesson) => lesson.phaseIndex === phaseIndex).length;
  if (actual !== count) fail(`Phase ${phaseIndex}: expected ${count}, found ${actual}`);
});

const candleDatasets = new Map<string, string>();
function validateCandleDataset(id: string, moves: number[], wicks?: { upper?: number[]; lower?: number[] }) {
  if (!moves.length) fail(`Empty synthetic price dataset for ${id}`);
  const key = JSON.stringify({ moves, wicks: wicks ?? null });
  const earlier = candleDatasets.get(key);
  if (earlier) fail(`Duplicate chart dataset used by ${earlier} and ${id}`);
  candleDatasets.set(key, id);
  const candles = buildSyntheticCandles(moves, 100, wicks);
  candles.forEach((candle, index) => {
    if (!(candle.low <= candle.open && candle.open <= candle.high)
      || !(candle.low <= candle.close && candle.close <= candle.high)) {
      fail(`Invalid OHLC candle ${index} in ${id}`);
    }
    if (index > 0 && candle.open !== candles[index - 1].close) {
      fail(`Discontinuous open/close sequence in ${id}`);
    }
  });
  for (const move of moves) if (!Number.isFinite(move) || move === 0) fail(`Invalid price movement in ${id}`);
}

for (const [id, definition] of Object.entries(diagramManifest) as [keyof typeof diagramManifest, DiagramDefinition][]) {
  if (!definition.purpose.trim()) fail(`Missing educational purpose for ${id}`);
  if (definition.kind === "price") {
    validateCandleDataset(id, definition.moves, definition.wicks);
    for (const annotation of definition.annotations ?? []) {
      if (!Number.isInteger(annotation.bar) || annotation.bar < 0 || annotation.bar >= definition.moves.length) {
        fail(`Invalid annotation bar in ${id}`);
      }
    }
    for (const level of definition.levels ?? []) {
      if (level.value === undefined && (level.bar === undefined || !level.point || level.bar >= definition.moves.length)) {
        fail(`Invalid price level mapping in ${id}`);
      }
    }
  } else if (definition.kind === "comparison") {
    if (definition.panels.length < 2) fail(`Comparison diagram needs multiple panels: ${id}`);
    for (const [index, panel] of definition.panels.entries()) {
      validateCandleDataset(`${id} panel ${index + 1}`, panel.moves, panel.wicks);
      for (const annotation of panel.annotations) {
        if (!Number.isInteger(annotation.bar) || annotation.bar < 0 || annotation.bar >= panel.moves.length) {
          fail(`Invalid annotation bar in ${id} panel ${index + 1}`);
        }
      }
      for (const level of panel.levels ?? []) {
        if (level.value === undefined && (level.bar === undefined || !level.point || level.bar >= panel.moves.length)) {
          fail(`Invalid price level mapping in ${id} panel ${index + 1}`);
        }
      }
    }
  } else if (definition.kind === "time-window-setup") {
    validateCandleDataset(`${id} setup`, definition.setup.moves);
    for (const annotation of definition.setup.annotations) {
      if (annotation.bar < 0 || annotation.bar >= definition.setup.moves.length) fail(`Invalid setup annotation in ${id}`);
    }
  }
}

const methods = new Set<string>();
const seeds = new Set<number>();
const indicatorData = new Set<string>();
for (const indicator of indicators) {
  const definition = diagramManifest[indicator.id as keyof typeof diagramManifest];
  if (definition.kind !== "indicator") fail(`Indicator ${indicator.id} does not have a calculated indicator diagram`);
  if (methods.has(definition.method)) fail(`Indicator calculation method reused: ${definition.method}`);
  if (seeds.has(definition.seed)) fail(`Synthetic indicator dataset seed reused: ${definition.seed}`);
  methods.add(definition.method);
  seeds.add(definition.seed);
  const calculated = calculateIndicator(definition);
  const datasetKey = JSON.stringify(calculated.bars);
  if (indicatorData.has(datasetKey)) fail(`Duplicate synthetic indicator dataset: ${indicator.id}`);
  indicatorData.add(datasetKey);
  calculated.bars.forEach((bar, index) => {
    if (!(bar.low <= bar.open && bar.open <= bar.high) || !(bar.low <= bar.close && bar.close <= bar.high)) {
      fail(`Invalid synthetic OHLCV bar ${index} in ${indicator.id}`);
    }
    if (bar.volume <= 0 || bar.tickActivity <= 0) fail(`Invalid synthetic volume data in ${indicator.id}`);
  });
  for (const series of calculated.series) {
    if (!series.values.some((value) => value !== null)) fail(`Empty calculated series ${series.name} in ${indicator.id}`);
    if (series.values.some((value) => value !== null && !Number.isFinite(value))) fail(`Non-finite ${series.name} value in ${indicator.id}`);
  }
  if (definition.method === "rsi" && calculated.series[0].values.some((value) => value !== null && (value < 0 || value > 100))) {
    fail("RSI values must remain within 0–100");
  }
  if (definition.method === "stochastic" && calculated.series.some((series) => series.values.some((value) => value !== null && (value < 0 || value > 100)))) {
    fail("Stochastic values must remain within 0–100");
  }
  if (definition.method === "macd" && (!calculated.histogram || calculated.series.length !== 2)) fail("MACD needs line, signal and histogram series");
  if (definition.method === "bollinger" && !calculated.bands) fail("Bollinger illustration is missing calculated bands");
  if (definition.method === "fibonacci" && !calculated.references?.some((reference) => reference.label.startsWith("161.8%"))) {
    fail("Fibonacci illustration is missing the 161.8% extension");
  }
  if (definition.method === "ichimoku" && calculated.series.length !== 6) fail("Ichimoku illustration is missing a component");
}
if (methods.size !== 12) fail(`Expected 12 indicator calculation methods, found ${methods.size}`);

if (!glossary.length) fail("Glossary is empty");
if ("extraction" in manuscript) fail("Internal extraction metadata is present in public content");
if (JSON.stringify(manuscript).match(/SMC_Master_Manuscript_v1_Draft\.docx|needs-review|sourceParagraphs|sourceReference|reviewStatus/i)) {
  fail("Internal manuscript/review metadata appears in public content");
}

console.log(`Content and diagram validation passed: 38 lessons, 12 calculated indicators, ${glossary.length} glossary terms, 50 explicit assignments, 9 phases.`);

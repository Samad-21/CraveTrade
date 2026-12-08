export type ResourceDiagramId =
  | "0.1" | "0.2" | "0.3" | "0.4"
  | "1.1" | "1.2" | "1.3" | "1.4" | "1.5" | "1.6" | "1.7"
  | "2.1" | "2.2" | "2.3" | "2.4" | "2.5"
  | "3.1" | "3.2" | "3.3" | "3.4" | "3.5" | "3.6" | "3.7"
  | "4.1" | "4.2" | "4.3" | "4.4"
  | "5.1" | "5.2" | "5.3" | "5.4" | "5.5"
  | "6.1" | "6.2"
  | "7.1" | "7.2" | "7.3"
  | "8.1"
  | "IND-01" | "IND-02" | "IND-03" | "IND-04" | "IND-05" | "IND-06"
  | "IND-07" | "IND-08" | "IND-09" | "IND-10" | "IND-11" | "IND-12";

export interface CandleAnnotation {
  bar: number;
  place: "high" | "low" | "open" | "close";
  text: string;
}

export interface PriceLevel {
  label: string;
  value?: number;
  bar?: number;
  point?: "high" | "low" | "open" | "close";
}

export interface PriceZone {
  from: number;
  to: number;
  label: string;
}

export interface PriceTrendline {
  fromBar: number;
  toBar: number;
  point: "high" | "low";
  label: string;
}

interface WickOverrides {
  upper?: number[];
  lower?: number[];
}

interface PriceDiagram {
  kind: "price";
  purpose: string;
  moves: number[];
  annotations?: CandleAnnotation[];
  levels?: PriceLevel[];
  zones?: PriceZone[];
  trendlines?: PriceTrendline[];
  wicks?: WickOverrides;
  note?: string;
}

interface ComparisonDiagram {
  kind: "comparison";
  purpose: string;
  panels: {
    title: string;
    moves: number[];
    annotations: CandleAnnotation[];
    levels?: PriceLevel[];
    zones?: PriceZone[];
    trendlines?: PriceTrendline[];
    wicks?: WickOverrides;
  }[];
  note?: string;
}

interface SequenceDiagram {
  kind: "sequence";
  purpose: string;
  steps: { title: string; detail: string }[];
  note?: string;
}

interface TimelineDiagram {
  kind: "timeline";
  purpose: string;
  timezone: string;
  events: { time: string; title: string; detail: string }[];
  note?: string;
}

interface TimeWindowSetupDiagram {
  kind: "time-window-setup";
  purpose: string;
  timezone: string;
  windows: { time: string; title: string; detail: string }[];
  setup: {
    moves: number[];
    annotations: CandleAnnotation[];
    zones: PriceZone[];
  };
  note?: string;
}

interface TableDiagram {
  kind: "table";
  purpose: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

type IndicatorMethod = "sma" | "ema" | "rsi" | "macd" | "bollinger" | "atr" | "stochastic" | "adx" | "vwap" | "fibonacci" | "ichimoku" | "volume";

export interface IndicatorDiagram {
  kind: "indicator";
  purpose: string;
  method: IndicatorMethod;
  seed: number;
  drift: number;
  amplitude: number;
  note: string;
}

export type DiagramDefinition =
  | PriceDiagram
  | ComparisonDiagram
  | SequenceDiagram
  | TimelineDiagram
  | TimeWindowSetupDiagram
  | TableDiagram
  | IndicatorDiagram;

const price = (purpose: string, moves: number[], annotations: CandleAnnotation[] = [], levels?: PriceLevel[], zones?: PriceZone[], note?: string, trendlines?: PriceTrendline[], wicks?: WickOverrides): PriceDiagram => ({
  kind: "price", purpose, moves, annotations, levels, zones, note, trendlines, wicks,
});
const compare = (purpose: string, panels: ComparisonDiagram["panels"], note?: string): ComparisonDiagram => ({ kind: "comparison", purpose, panels, note });
const sequence = (purpose: string, steps: SequenceDiagram["steps"], note?: string): SequenceDiagram => ({ kind: "sequence", purpose, steps, note });
const timeline = (purpose: string, timezone: string, events: TimelineDiagram["events"], note?: string): TimelineDiagram => ({ kind: "timeline", purpose, timezone, events, note });
const timeWindowSetup = (purpose: string, timezone: string, windows: TimeWindowSetupDiagram["windows"], setup: TimeWindowSetupDiagram["setup"], note?: string): TimeWindowSetupDiagram => ({
  kind: "time-window-setup", purpose, timezone, windows, setup, note,
});
const table = (purpose: string, columns: string[], rows: string[][], note?: string): TableDiagram => ({ kind: "table", purpose, columns, rows, note });
const indicator = (purpose: string, method: IndicatorMethod, seed: number, drift: number, amplitude: number, note: string): IndicatorDiagram => ({
  kind: "indicator", purpose, method, seed, drift, amplitude, note,
});

export const diagramManifest: Record<ResourceDiagramId, DiagramDefinition> = {
  "0.1": price("Price action around a range, resting liquidity and a reaction; the illustration describes observable behaviour, not market intent.", [1, 2, -1, 1, -2, 3, -1, -3, 2, 2, 1, -1], [
    { bar: 3, place: "high", text: "Repeated-high area" }, { bar: 7, place: "low", text: "Liquidity run" }, { bar: 10, place: "high", text: "Reaction" },
  ], [{ bar: 1, point: "high", label: "Range high" }, { bar: 4, point: "low", label: "Range low" }]),
  "0.2": compare("Bullish and bearish candle anatomy with valid OHLC values. The marked OHLC labels refer to the displayed candle.", [
    { title: "Bullish candle", moves: [5], annotations: [{ bar: 0, place: "open", text: "Open" }, { bar: 0, place: "high", text: "High" }, { bar: 0, place: "low", text: "Low" }, { bar: 0, place: "close", text: "Close" }] },
    { title: "Bearish candle", moves: [-5], annotations: [{ bar: 0, place: "open", text: "Open" }, { bar: 0, place: "high", text: "High" }, { bar: 0, place: "low", text: "Low" }, { bar: 0, place: "close", text: "Close" }] },
  ], "OHLC labels identify open, high, low and close. Synthetic illustrative prices."),
  "0.3": price("Local swing points identified by neighbouring highs and lows in the plotted sequence.", [2, 5, -2, -3, 2, 6, -2, -4, 2, 5], [
    { bar: 1, place: "high", text: "Swing high" }, { bar: 3, place: "low", text: "Swing low" }, { bar: 5, place: "high", text: "Higher swing high" },
  ]),
  "0.4": sequence("Timeframe hierarchy alongside an illustrative position-size calculation from a fixed risk budget and stop distance.", [
    { title: "Higher timeframe", detail: "Context and broad structure" },
    { title: "Lower timeframe", detail: "Refine setup; does not remove risk" },
    { title: "Risk example", detail: "$100 risk ÷ $2 per-unit stop distance = 50 units before costs" },
  ], "Illustrative arithmetic only. Instrument size, contract value, spread, fees and slippage change the executable quantity."),
  "1.1": compare("Bullish and bearish swing sequences label higher highs, higher lows, lower highs and lower lows at their actual pivots.", [
    { title: "Bullish structure", moves: [4, -2, 5, -2, 4, -3, 5], annotations: [{ bar: 0, place: "high", text: "HH" }, { bar: 1, place: "low", text: "HL" }, { bar: 2, place: "high", text: "HH" }, { bar: 3, place: "low", text: "HL" }] },
    { title: "Bearish structure", moves: [-4, 2, -5, 2, -4, 3, -5], annotations: [{ bar: 0, place: "low", text: "LL" }, { bar: 1, place: "high", text: "LH" }, { bar: 2, place: "low", text: "LL" }, { bar: 3, place: "high", text: "LH" }] },
  ]),
  "1.2": compare("Bullish and bearish break of structure examples show a candle close beyond the prior swing level.", [
    { title: "Bullish BOS", moves: [3, -2, 4, -2, 2, 5], annotations: [{ bar: 5, place: "high", text: "Close above level" }], levels: [{ bar: 0, point: "high", label: "Prior high" }] },
    { title: "Bearish BOS", moves: [-3, 2, -4, 2, -2, -5], annotations: [{ bar: 5, place: "low", text: "Close below level" }], levels: [{ bar: 0, point: "low", label: "Prior low" }] },
  ], "The course's BOS convention requires a candle close beyond the reference; this is not a universal market rule."),
  "1.3": compare("Bullish and bearish changes of character show a break against the preceding swing sequence, without predicting reversal.", [
    { title: "Bullish CHoCH", moves: [-4, 2, -3, 2, -2, 5], annotations: [{ bar: 5, place: "high", text: "CHoCH" }], levels: [{ bar: 3, point: "high", label: "Lower-high reference" }] },
    { title: "Bearish CHoCH", moves: [4, -2, 3, -2, 2, -5], annotations: [{ bar: 5, place: "low", text: "CHoCH" }], levels: [{ bar: 3, point: "low", label: "Higher-low reference" }] },
  ], "A structural character change is an interpretation, not proof of a trend reversal."),
  "1.4": price("Nested internal swings inside a larger directional swing; inner pivots do not replace the external range.", [5, -2, 2, -1, 2, -2, 5, -2], [
    { bar: 0, place: "high", text: "External swing high" }, { bar: 2, place: "high", text: "Internal high" }, { bar: 4, place: "low", text: "Internal low" }, { bar: 7, place: "high", text: "External continuation" },
  ], undefined, [{ from: 94, to: 106, label: "External swing range" }]),
  "1.5": compare("Protected low and protected high are shown only after continuation confirms the reference swing; pullbacks remain separate.", [
    { title: "Bullish protected low", moves: [4, -3, 5], annotations: [{ bar: 1, place: "low", text: "Protected low" }, { bar: 2, place: "high", text: "Continuation" }], levels: [{ bar: 0, point: "high", label: "Prior high" }] },
    { title: "Bearish protected high", moves: [-4, 3, -5], annotations: [{ bar: 1, place: "high", text: "Protected high" }, { bar: 2, place: "low", text: "Continuation" }], levels: [{ bar: 0, point: "low", label: "Prior low" }] },
  ]),
  "1.6": price("Internal liquidity and an inducement interpretation: a local low is swept before price moves toward an external reference.", [3, -2, 2, -4, 3, 5, -1], [
    { bar: 2, place: "low", text: "Internal low" }, { bar: 3, place: "low", text: "Sweep" }, { bar: 5, place: "high", text: "External target" },
  ], [{ bar: 2, point: "low", label: "Internal liquidity" }, { bar: 5, point: "high", label: "External reference" }], undefined, "Inducement is a course interpretation; a chart alone cannot establish intent."),
  "1.7": sequence("A higher-timeframe swing sets context while lower-timeframe swings form inside its range; the relationship is nested, not predictive.", [
    { title: "Higher timeframe", detail: "Mark external swing high and low" },
    { title: "Intermediate timeframe", detail: "Describe internal legs within the HTF range" },
    { title: "Lower timeframe", detail: "Refine local structure; respect higher-timeframe invalidation" },
  ]),
  "2.1": price("Buy-side liquidity above prior highs and sell-side liquidity below prior lows as reference areas, not guaranteed orders.", [2, 4, -3, -2, 1, -5, 2, 3], [
    { bar: 1, place: "high", text: "BSL reference" }, { bar: 5, place: "low", text: "SSL sweep" },
  ], [{ bar: 1, point: "high", label: "Above prior high: BSL" }, { bar: 4, point: "low", label: "Below prior low: SSL" }]),
  "2.2": compare("Equal highs, equal lows and a descending trendline mark possible liquidity references.", [
    { title: "Equal highs and lows", moves: [4, -3, 3, -3, 4, -4, 3], annotations: [{ bar: 0, place: "high", text: "Equal highs" }, { bar: 2, place: "high", text: "EQH" }, { bar: 3, place: "low", text: "EQL" }, { bar: 5, place: "low", text: "Equal lows" }] },
    { title: "Trendline liquidity", moves: [-2, 4, -3, 2, -3, 1, -4], annotations: [{ bar: 1, place: "high", text: "Lower high" }, { bar: 3, place: "high", text: "Lower high" }, { bar: 5, place: "high", text: "Trendline test" }], trendlines: [{ fromBar: 1, toBar: 5, point: "high", label: "Descending trendline" }] },
  ]),
  "2.3": timeline("Prior-day high/low and session range references shown across a session timeline; session boundaries depend on the chosen venue and clock.", "UTC examples; convert for local daylight-saving time and instrument session", [
    { time: "00:00", title: "Day opens", detail: "Carry forward PDH / PDL" },
    { time: "07:00", title: "London window", detail: "Mark session high / low" },
    { time: "13:30", title: "New York window", detail: "Observe overlap and updated range" },
    { time: "21:00", title: "Day closes", detail: "Finalize references for next day" },
  ], "Illustrative UTC markers only; session definitions and DST conversion vary."),
  "2.4": compare("Side-by-side sweep and confirmed-break examples distinguish a wick beyond a level with close back inside from a close through it.", [
    { title: "Sweep and rejection", moves: [2, 3, -2, 4, -5], annotations: [{ bar: 3, place: "high", text: "Trades above" }, { bar: 4, place: "low", text: "Closes back inside" }], levels: [{ bar: 1, point: "high", label: "Reference high" }] },
    { title: "Confirmed break", moves: [2, 3, -2, 4, 3], annotations: [{ bar: 4, place: "high", text: "Closes above" }], levels: [{ bar: 1, point: "high", label: "Reference high" }] },
  ], "Illustrates observable OHLC differences only; neither outcome establishes future direction."),
  "2.5": price("Internal range liquidity sits between dealing-range boundaries; external references sit beyond the range high and low.", [2, 3, -2, 2, -3, 2, -2, 4], [
    { bar: 3, place: "high", text: "Internal highs" }, { bar: 4, place: "low", text: "Internal lows" }, { bar: 7, place: "high", text: "External liquidity" },
  ], [{ value: 108, label: "External range high" }, { value: 92, label: "External range low" }]),
  "3.1": compare("Bullish and bearish order-block examples mark the final opposing candle before the illustrated displacement; boundaries are explicit, not universal.", [
    { title: "Bullish OB example", moves: [-2, 2, -3, 7, 2], annotations: [{ bar: 2, place: "low", text: "Candidate OB" }, { bar: 3, place: "high", text: "Displacement" }], zones: [{ from: 96.2, to: 100.8, label: "Marked candle range" }] },
    { title: "Bearish OB example", moves: [2, -2, 3, -7, -2], annotations: [{ bar: 2, place: "high", text: "Candidate OB" }, { bar: 3, place: "low", text: "Displacement" }], zones: [{ from: 99.2, to: 103.8, label: "Marked candle range" }] },
  ]),
  "3.2": compare("Bullish and bearish fair-value-gap examples show three-candle non-overlap; an inverse gap shows a prior zone crossed in the opposite direction.", [
    { title: "Bullish FVG", moves: [2, 7, 2], annotations: [{ bar: 1, place: "high", text: "Displacement" }], zones: [{ from: 102.8, to: 108.2, label: "Gap: candle 1 high to candle 3 low" }] },
    { title: "Bearish FVG", moves: [-2, -7, -2], annotations: [{ bar: 1, place: "low", text: "Displacement" }], zones: [{ from: 91.8, to: 97.2, label: "Gap: candle 3 high to candle 1 low" }] },
    { title: "Inverse FVG", moves: [2, 7, 2, -4, -7], annotations: [{ bar: 4, place: "low", text: "Close through prior gap" }], zones: [{ from: 102.8, to: 108.2, label: "Prior bullish gap" }] },
  ], "Gap boundaries are calculated from candle extremes; chart is synthetic and not a universal FVG rule."),
  "3.3": price("A failed bullish order-block area is crossed with displacement and later revisited as a candidate breaker zone.", [3, -2, 2, -6, 5], [
    { bar: 2, place: "low", text: "Original candidate" }, { bar: 3, place: "low", text: "Failure / break" }, { bar: 4, place: "high", text: "Revisit" },
  ], undefined, [{ from: 100.2, to: 103.8, label: "Candidate breaker zone" }], "Breaker terminology and exact candle boundaries vary by methodology; this is an illustrative sequence."),
  "3.4": price("A mitigation-block candidate is identified from a prior opposing candle, followed by departure and a later revisit.", [2, -2, 6, -3, 2, -2], [
    { bar: 1, place: "low", text: "Candidate block" }, { bar: 2, place: "high", text: "Departure" }, { bar: 5, place: "low", text: "Later revisit" },
  ], undefined, [{ from: 99.2, to: 102.8, label: "Illustrative zone" }], "The named pattern is a methodology-specific interpretation, not a standardized exchange term."),
  "3.5": compare("A rejection block is contrasted with a propulsion block using separate candle sequences and explicitly marked candidate zones.", [
    { title: "Rejection-block example", moves: [3, -2, 4, -5, -2], annotations: [{ bar: 2, place: "high", text: "Rejection wick" }, { bar: 3, place: "low", text: "Departure" }], zones: [{ from: 105, to: 105.8, label: "Candidate rejection area" }] },
    { title: "Propulsion-block example", moves: [2, 5, -2, 7, 2], annotations: [{ bar: 1, place: "high", text: "First expansion" }, { bar: 3, place: "high", text: "Second expansion" }], zones: [{ from: 104.2, to: 107.8, label: "Candidate continuation area" }] },
  ], "Definitions are methodology-specific. Confirm exact boundaries and qualification rules with the course mentor."),
  "3.6": price("Premium, discount and equilibrium are measured on the shown dealing range; OTE retracement bands use explicit Fibonacci ratios.", [3, 4, -2, -5, 2, -4, 3], [
    { bar: 0, place: "low", text: "Swing low" }, { bar: 1, place: "high", text: "Swing high" }, { bar: 5, place: "low", text: "OTE area" },
  ], [{ value: 107.8, label: "0.000 swing high" }, { value: 105.298, label: "0.236" }, { value: 103.751, label: "0.382" }, { value: 102.5, label: "0.500 equilibrium" }, { value: 101.249, label: "0.618" }, { value: 99.468, label: "0.786 OTE boundary" }, { value: 97.2, label: "1.000 swing low" }], [{ from: 99.468, to: 101.249, label: "OTE 0.618–0.786" }]),
  "3.7": table("POI qualification checklist separates observable evidence, context and risk checks; it is a review aid rather than a signal.", ["Check", "Question"], [
    ["Context", "Does it align with the defined range and timeframe?"],
    ["Evidence", "What observable displacement or structure supports it?"],
    ["Location", "Are exact zone boundaries stated and reproducible?"],
    ["Invalidation", "What observation would negate the idea?"],
    ["Risk", "Are size, costs and execution limits accounted for?"],
  ], "Checklist does not guarantee setup quality or outcome."),
  "4.1": timeline("Trading-session timeline with common New York local-time conventions for Asian, London, New York AM and London-close windows.", "New York local time (America/New_York); daylight-saving transitions change UTC conversions", [
    { time: "20:00–00:00", title: "Asian example", detail: "Common local-time convention" },
    { time: "02:00–05:00", title: "London example", detail: "Common local-time convention" },
    { time: "07:00–10:00", title: "New York AM", detail: "Common local-time convention" },
    { time: "10:00–12:00", title: "London close", detail: "Common local-time convention" },
  ], "Session boundaries vary by mentor, market and venue. Forex has no single centralized exchange schedule; confirm current time and daylight-saving conversion."),
  "4.2": timeWindowSetup("The three common New York Silver Bullet windows are paired with a separate synthetic example of liquidity context, displacement and FVG formation.", "New York local time (America/New_York)", [
    { time: "03:00–04:00", title: "London window", detail: "Observe qualifying context, not time alone" },
    { time: "10:00–11:00", title: "New York AM", detail: "Observe qualifying context, not time alone" },
    { time: "14:00–15:00", title: "New York PM", detail: "Observe qualifying context, not time alone" },
  ], { moves: [2, -2, 1, -5, 7, 6, -4, 3], annotations: [
    { bar: 3, place: "low", text: "Liquidity sweep" }, { bar: 4, place: "high", text: "Displacement / MSS" }, { bar: 6, place: "low", text: "Retracement" },
  ], zones: [{ from: 103.8, to: 104.2, label: "Three-candle FVG" }] },
  "Illustrative pattern only; manuscript windows are New York local time. Verify daylight-saving conversion and mentor-specific criteria."),
  "4.3": sequence("Accumulation, manipulation and distribution are a conceptual phase interpretation mapped to observed range, excursion and expansion.", [
    { title: "Accumulation (interpretation)", detail: "Price consolidates within an observed range" },
    { title: "Manipulation (interpretation)", detail: "Price briefly moves beyond a range boundary" },
    { title: "Distribution (interpretation)", detail: "A subsequent directional move is observed" },
  ], "These labels do not establish coordinated activity or participant intent."),
  "4.4": compare("News-volatility execution-risk comparison shows a normal-spread period and an illustrative spread-expansion period around a scheduled event.", [
    { title: "Before event", moves: [2, -1, 2, -2, 1], annotations: [{ bar: 2, place: "high", text: "Illustrative price" }] },
    { title: "Around event", moves: [2, -5, 8, -7, 4], annotations: [{ bar: 2, place: "high", text: "Wider range" }] },
  ], "Spread bars are schematic. Actual spreads, gaps, slippage and fills vary by venue and event; no execution is guaranteed."),
  "5.1": sequence("Higher-, intermediate- and lower-timeframe analysis workflow, with decisions passed down only after context and invalidation are recorded.", [
    { title: "Higher timeframe", detail: "Define range, context and invalidation" },
    { title: "Intermediate timeframe", detail: "Locate the setup within that context" },
    { title: "Lower timeframe", detail: "Assess entry evidence and executable risk" },
    { title: "Before execution", detail: "Check costs, size, event risk and written rules" },
  ]),
  "5.2": price("Model A sequence annotates liquidity sweep, market-structure shift, displacement, fair-value gap and retracement in order.", [2, -2, 1, -5, 7, 6, -4, 3, -2], [
    { bar: 3, place: "low", text: "Sweep" }, { bar: 4, place: "high", text: "MSS" }, { bar: 5, place: "high", text: "Displacement" }, { bar: 6, place: "low", text: "Retracement" },
  ], undefined, [{ from: 103.8, to: 104.2, label: "Three-candle FVG" }]),
  "5.3": price("Higher-timeframe point of interest contains a lower-timeframe bearish sequence that shifts and closes above a prior lower high.", [-2, 2, -3, 2, 5], [
    { bar: 1, place: "high", text: "Lower high" }, { bar: 4, place: "high", text: "CHoCH close" },
  ], [{ bar: 3, point: "high", label: "Lower-high reference" }], [{ from: 94, to: 98, label: "HTF POI" }]),
  "5.4": compare("Three separate candidate illustrations correspond to the manuscript's provisional C, D and E descriptions; all mappings remain explicitly unconfirmed.", [
    { title: "Model C — candidate continuation", moves: [3, -2, 5, -2, 3], annotations: [{ bar: 2, place: "high", text: "Continuation BOS" }, { bar: 3, place: "low", text: "Retracement" }] },
    { title: "Model D — candidate breaker retest", moves: [-2, 2, -6, -3, 8], annotations: [{ bar: 2, place: "low", text: "Structure shift" }, { bar: 4, place: "high", text: "Breaker retest" }], zones: [{ from: 98, to: 101, label: "Candidate breaker" }] },
    { title: "Model E — candidate CRT sequence", moves: [-5, 3], annotations: [{ bar: 0, place: "low", text: "Reference low" }, { bar: 1, place: "low", text: "Breach then close inside" }], wicks: { lower: [0.8, 1.8] } },
  ], "The manuscript labels the C/D/E mapping and CRT invalidation rules provisional. These panels visualize candidate descriptions only; mentor confirmation is required before teaching them as rules."),
  "5.5": compare("Confirmation entry waits for additional observable evidence; risk entry acts nearer the point of interest with a closer invalidation but less confirmation.", [
    { title: "Confirmation entry", moves: [-3, 2, 4, -2], annotations: [{ bar: 2, place: "high", text: "Confirmation" }, { bar: 3, place: "low", text: "Entry after evidence" }] },
    { title: "Risk entry", moves: [-4, 2, 3], annotations: [{ bar: 0, place: "low", text: "POI" }, { bar: 1, place: "high", text: "Earlier entry" }] },
  ], "Relative entry location does not establish probability or expected value; stops can slip or be exceeded."),
  "6.1": price("Position-risk diagram labels entry, structural invalidation, stop and risk distance, then calculates units from a fixed cash risk.", [2, 3, -2, 1, -6], [
    { bar: 0, place: "open", text: "Entry: 100" }, { bar: 4, place: "close", text: "Stop: 98" },
  ], [{ value: 100, label: "Entry = 100" }, { value: 98, label: "Stop = 98" }], undefined, "Example: $100 ÷ (100−98) = 50 units before fees, slippage, contract multipliers or currency conversion."),
  "6.2": sequence("Trade-management map shows partial exits, remaining position, trailing-stop reference and risk-to-reward distances.", [
    { title: "Initial risk", detail: "Record entry, stop and 1R distance" },
    { title: "Partial exit", detail: "If rule-defined, reduce exposure at the selected level" },
    { title: "Remaining position", detail: "Recalculate risk; do not assume break-even fills" },
    { title: "Exit / trail", detail: "Apply written invalidation and trailing rules" },
  ], "Illustrative workflow; partial exits and trailing rules do not guarantee a positive result."),
  "7.1": sequence("Backtesting process and hypothetical metrics distinguish a tested sample from live execution.", [
    { title: "Define rules", detail: "Freeze setup, costs and exclusions before testing" },
    { title: "Record sample", detail: "Include wins, losses, skipped trades and drawdown" },
    { title: "Calculate", detail: "Win rate = wins ÷ trades; expectancy uses average win/loss and costs" },
    { title: "Review limits", detail: "Check sample size, bias, regime and out-of-sample results" },
  ], "All metrics are hypothetical until independently validated; past or backtested performance does not predict future results."),
  "7.2": table("Example trading-journal fields with one explicitly hypothetical record and annotations describing what to capture.", ["Field", "Example / record"], [
    ["Date / market", "Synthetic example · Market A"],
    ["Setup / timeframe", "Rule name · HTF / entry TF"],
    ["Entry / stop / size", "Record actual planned values"],
    ["Risk / costs", "Cash risk, spread, fees, slippage"],
    ["Outcome / R", "Record realized result after costs"],
    ["Process note", "Rule followed? Evidence and deviation"],
  ], "Illustrative template only; the sample row is not a historical trade."),
  "7.3": sequence("Progression distinguishes historical testing, simulated execution and live readiness; progression depends on predefined review criteria.", [
    { title: "Backtesting", detail: "Test fixed rules across a documented sample" },
    { title: "Demo trading", detail: "Practice execution and logging without live capital" },
    { title: "Readiness review", detail: "Review risk controls, costs, consistency and limitations" },
    { title: "Live exposure", detail: "Optional; only within independently chosen risk limits" },
  ], "This is an educational progression, not a recommendation to trade live."),
  "8.1": table("Common mistake and review checklist consolidates process safeguards without implying that passing a checklist creates an edge.", ["Common mistake", "Review before acting"], [
    ["Repainting structure", "Use a predefined swing and close convention"],
    ["Calling every wick a sweep", "Compare OHLC close with the stated level"],
    ["Overfitting zones", "Document boundaries and invalidation before outcome"],
    ["Ignoring costs", "Include spread, fees, slippage and size limits"],
    ["Treating backtests as forecasts", "Check sample size, bias and live differences"],
  ], "Checklist completion does not validate a strategy or guarantee a result."),
  "IND-01": indicator("Close price with an SMA calculated as the arithmetic mean of the prior five closes.", "sma", 101, 0.07, 1.8, "SMA(5) = sum of the latest five closes ÷ 5. Synthetic OHLCV series."),
  "IND-02": indicator("Price with SMA(5) and EMA(5) calculated from a distinct synthetic series for direct smoothing comparison.", "ema", 211, 0.03, 2.4, "EMA uses α=2/(n+1), seeded with the initial n-period mean; SMA is the rolling arithmetic mean."),
  "IND-03": indicator("RSI(5) from close-to-close gains and losses with 30/50/70 reference levels.", "rsi", 307, 0.02, 2.8, "RSI uses Wilder-smoothed gains and losses. Reference levels are conventions, not universal reversal signals."),
  "IND-04": indicator("MACD(5, 10, 4): fast EMA minus slow EMA, signal EMA and histogram.", "macd", 419, 0.08, 1.7, "MACD = EMA(5) − EMA(10); signal = EMA(4) of MACD; histogram = MACD − signal."),
  "IND-05": indicator("Bollinger Bands(5, 2σ) around close with a visible contraction and expansion in the synthetic series.", "bollinger", 523, 0.01, 3.2, "Bands use SMA(5) ± 2 population standard deviations of the five closes. Width changes describe dispersion, not direction."),
  "IND-06": indicator("True Range and Wilder ATR(5) calculated from synthetic OHLC data.", "atr", 631, 0.04, 2.1, "TR = max(high−low, |high−previous close|, |low−previous close|); ATR(5) uses Wilder smoothing."),
  "IND-07": indicator("Stochastic %K(5) and %D(3) from rolling high/low ranges.", "stochastic", 743, 0.02, 2.5, "%K = 100 × (close−lowest low)/(highest high−lowest low); %D is the 3-period SMA of %K."),
  "IND-08": indicator("ADX(5), +DI and −DI calculated with Wilder directional movement and true range.", "adx", 857, 0.05, 2.0, "Directional indicators and ADX use Wilder smoothing. ADX measures trend strength, not direction; DI lines show directional movement."),
  "IND-09": indicator("Price and cumulative session VWAP calculated from typical price and synthetic venue volume.", "vwap", 967, 0.04, 2.2, "VWAP = cumulative typical-price×volume ÷ cumulative volume. Session reset and volume source are venue-dependent."),
  "IND-10": indicator("Retracement and extension levels computed from the synthetic series' selected swing low/high.", "fibonacci", 1069, 0.06, 2.3, "Levels shown are ratios applied to the displayed anchor range; ratio selection and direction are conventions."),
  "IND-11": indicator("Ichimoku Tenkan-sen(9), Kijun-sen(26), Senkou spans(52) and Chikou span from synthetic OHLC.", "ichimoku", 1171, 0.05, 1.9, "Midpoint levels use rolling high/low ranges; Senkou spans are plotted 26 periods forward and Chikou 26 periods back."),
  "IND-12": indicator("Synthetic price, exchange-style volume and a separate tick-activity proxy for interpretation.", "volume", 1277, 0.03, 2.6, "Synthetic volume and tick-activity proxy are not market data. Tick counts are not interchangeable with traded volume."),
};

export const diagramIds = Object.keys(diagramManifest) as ResourceDiagramId[];
export const expectedResourceDiagramCount = 50;


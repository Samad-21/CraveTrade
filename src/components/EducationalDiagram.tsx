import type { CandleAnnotation, DiagramDefinition, PriceLevel, PriceTrendline, PriceZone, ResourceDiagramId } from "@/content/diagram-manifest";
import { diagramManifest } from "@/content/diagram-manifest";
import { calculateIndicator, type IndicatorSeries } from "@/content/indicator-calculations";
import { buildSyntheticCandles } from "@/content/synthetic-ohlc";

interface Props {
  title: string;
  variant: ResourceDiagramId;
}

const palette = {
  background: "#101722",
  grid: "#263449",
  text: "#eef3f7",
  muted: "#a9b5c6",
  bullish: "#45a98d",
  bearish: "#ef5350",
  accent: "#e4b86e",
  blue: "#80b7ff",
  zone: "#2563eb",
};

function wrapText(text: string, maximum = 30): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (line && `${line} ${word}`.length > maximum) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function SvgText({ text, x, y, maximum = 30, lineHeight = 17, fill = palette.text, fontSize = 13, anchor = "start" }: {
  text: string; x: number; y: number; maximum?: number; lineHeight?: number; fill?: string; fontSize?: number; anchor?: "start" | "middle" | "end";
}) {
  return <text x={x} y={y} fill={fill} fontSize={fontSize} textAnchor={anchor}>
    {wrapText(text, maximum).map((line, index) => <tspan key={`${line}-${index}`} x={x} dy={index === 0 ? 0 : lineHeight}>{line}</tspan>)}
  </text>;
}

function ChartGrid({ width = 760, height = 300, top = 36, bottom = 252 }: { width?: number; height?: number; top?: number; bottom?: number }) {
  return <g aria-hidden="true">
    <rect width={width} height={height} fill={palette.background} />
    {[0, 1, 2, 3, 4].map((step) => {
      const y = top + (bottom - top) * step / 4;
      return <line key={step} x1="42" y1={y} x2={width - 28} y2={y} stroke={palette.grid} strokeWidth="1" />;
    })}
  </g>;
}

function PriceChart({ title, moves, annotations = [], levels = [], zones = [], trendlines = [], wicks, start = 100 }: {
  title: string; moves: number[]; annotations?: CandleAnnotation[]; levels?: PriceLevel[]; zones?: PriceZone[];
  trendlines?: PriceTrendline[]; wicks?: { upper?: number[]; lower?: number[] }; start?: number;
}) {
  const candles = buildSyntheticCandles(moves, start, wicks);
  const levelValue = (level: PriceLevel) => level.value ?? candles[level.bar ?? -1]?.[level.point ?? "close"];
  const values = candles.flatMap((candle) => [candle.high, candle.low])
    .concat(levels.map(levelValue).filter((value): value is number => value !== undefined), zones.flatMap((zone) => [zone.from, zone.to]));
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const padding = Math.max((maximum - minimum) * 0.12, 1);
  const floor = minimum - padding;
  const ceiling = maximum + padding;
  const left = 54;
  const right = 720;
  const top = 38;
  const bottom = 252;
  const x = (index: number) => left + (index + 0.5) * (right - left) / candles.length;
  const y = (value: number) => top + (ceiling - value) * (bottom - top) / (ceiling - floor);
  const barWidth = Math.min(34, (right - left) / candles.length * 0.5);

  return <svg viewBox="0 0 760 300" role="img" aria-label={title}>
    <title>{title}</title>
    <desc>Valid synthetic OHLC candles. Each open equals the prior close; wicks extend beyond the candle body.</desc>
    <ChartGrid />
    {zones.map((zone) => {
      const y1 = y(Math.max(zone.from, zone.to));
      const y2 = y(Math.min(zone.from, zone.to));
      return <g key={zone.label}>
        <rect x={left} y={y1} width={right - left} height={Math.max(y2 - y1, 2)} fill={palette.zone} opacity=".2" />
        <text x={left + 5} y={Math.max(y1 - 4, 18)} fill="#b9d5ff" fontSize="12">{zone.label}</text>
      </g>;
    })}
    {[0, 1, 2, 3, 4].map((step) => {
      const value = ceiling - (ceiling - floor) * step / 4;
      const yPosition = top + (bottom - top) * step / 4;
      return <text key={`price-${step}`} x={left - 7} y={yPosition + 3} textAnchor="end" fill={palette.muted} fontSize="9">{value.toFixed(2)}</text>;
    })}
    {levels.map((level) => {
      const value = levelValue(level);
      if (value === undefined) return null;
      return <g key={level.label}>
        <line x1={left} y1={y(value)} x2={right} y2={y(value)} stroke={palette.accent} strokeDasharray="6 5" />
        <text x={right - 4} y={y(value) - 5} fill="#f2d39d" fontSize="11" textAnchor="end">{level.label}</text>
      </g>;
    })}
    {candles.map((candle, index) => {
      const center = x(index);
      const bodyTop = y(Math.max(candle.open, candle.close));
      const bodyBottom = y(Math.min(candle.open, candle.close));
      const color = candle.close >= candle.open ? palette.bullish : palette.bearish;
      return <g key={`${index}-${candle.open}`}>
        <line x1={center} y1={y(candle.high)} x2={center} y2={y(candle.low)} stroke={color} strokeWidth="2" />
        <rect x={center - barWidth / 2} y={bodyTop} width={barWidth} height={Math.max(bodyBottom - bodyTop, 2)} fill={color} />
      </g>;
    })}
    {trendlines.map((trendline) => {
      const from = candles[trendline.fromBar];
      const to = candles[trendline.toBar];
      if (!from || !to) return null;
      const fromY = y(from[trendline.point]);
      const toY = y(to[trendline.point]);
      return <g key={trendline.label}>
        <line x1={x(trendline.fromBar)} y1={fromY} x2={x(trendline.toBar)} y2={toY} stroke={palette.accent} strokeWidth="2" strokeDasharray="5 4" />
        <text x={(x(trendline.fromBar) + x(trendline.toBar)) / 2} y={(fromY + toY) / 2 - 7} fill="#f2d39d" fontSize="11" textAnchor="middle">{trendline.label}</text>
      </g>;
    })}
    {annotations.map((annotation, index) => {
      const candle = candles[annotation.bar];
      if (!candle) return null;
      const value = candle[annotation.place];
      const xOffset = annotation.place === "open" ? -16 : annotation.place === "close" ? 16 : 0;
      const yOffset = annotation.place === "high" || annotation.place === "open" || annotation.place === "close" ? -9 : 18;
      return <text key={`${annotation.text}-${index}`} x={x(annotation.bar) + xOffset} y={y(value) + yOffset}
        fill={palette.text} fontSize="12" fontWeight="650" textAnchor="middle">{annotation.text}</text>;
    })}
    <text x="54" y="280" fill={palette.muted} fontSize="11">Synthetic OHLC sequence · bars in order</text>
  </svg>;
}

function SequenceDiagram({ steps }: { steps: Extract<DiagramDefinition, { kind: "sequence" }>["steps"] }) {
  const columns = steps.length <= 3 ? steps.length : 2;
  const rows = Math.ceil(steps.length / columns);
  const cardWidth = 680 / columns;
  const cardHeight = 70;
  const height = 70 + rows * (cardHeight + 20);
  return <svg viewBox={`0 0 760 ${height}`} role="img" aria-label="Educational workflow diagram">
    <title>Educational workflow</title>
    <desc>Ordered steps shown as separate labelled cards.</desc>
    <ChartGrid width={760} height={height} top={18} bottom={height - 18} />
    {steps.map((step, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = 42 + column * cardWidth;
      const y = 30 + row * (cardHeight + 20);
      return <g key={step.title}>
        <rect x={x} y={y} width={cardWidth - 14} height={cardHeight} rx="8" fill="#172230" stroke="#526881" />
        <circle cx={x + 20} cy={y + 22} r="12" fill={palette.accent} />
        <text x={x + 20} y={y + 26} textAnchor="middle" fill="#111923" fontSize="12" fontWeight="700">{index + 1}</text>
        <SvgText text={step.title} x={x + 42} y={y + 21} maximum={24} fontSize={13} fill={palette.accent} />
        <SvgText text={step.detail} x={x + 12} y={y + 47} maximum={Math.floor((cardWidth - 35) / 7)} fontSize={12} fill={palette.text} />
        {index < steps.length - 1 && <path d={`M ${x + cardWidth - 12} ${y + cardHeight / 2} l 8 0 l -4 -4 m 4 4 l -4 4`} stroke={palette.accent} fill="none" />}
      </g>;
    })}
  </svg>;
}

function TimelineDiagram({ timezone, events }: Pick<Extract<DiagramDefinition, { kind: "timeline" }>, "timezone" | "events">) {
  const left = 70;
  const right = 700;
  const step = (right - left) / Math.max(events.length - 1, 1);
  return <svg viewBox="0 0 760 330" role="img" aria-label="Session timeline">
    <title>Session timeline</title>
    <desc>{timezone}</desc>
    <ChartGrid height={330} bottom={295} />
    <text x="40" y="24" fill={palette.accent} fontSize="12">{timezone}</text>
    <line x1={left} y1="66" x2={right} y2="66" stroke={palette.accent} strokeWidth="3" />
    {events.map((event, index) => {
      const x = left + index * step;
      const boxX = Math.min(Math.max(x - 76, 35), 565);
      return <g key={event.time}>
        <circle cx={x} cy="66" r="7" fill={palette.accent} />
        <line x1={x} y1="73" x2={x} y2="91" stroke={palette.accent} />
        <rect x={boxX} y="91" width="160" height="160" rx="8" fill="#172230" stroke="#526881" />
        <SvgText text={event.time} x={boxX + 10} y={116} maximum={20} fill={palette.accent} fontSize={12} />
        <SvgText text={event.title} x={boxX + 10} y={154} maximum={20} fill={palette.text} fontSize={13} />
        <SvgText text={event.detail} x={boxX + 10} y={196} maximum={20} fill={palette.muted} fontSize={12} />
      </g>;
    })}
    <text x="40" y="282" fill={palette.muted} fontSize="12">Times are illustrative; confirm session and daylight-saving conventions.</text>
  </svg>;
}

function TimeWindowSetup({ definition }: { definition: Extract<DiagramDefinition, { kind: "time-window-setup" }> }) {
  return <>
    <TimelineDiagram timezone={definition.timezone} events={definition.windows} />
    <section className="diagram-panel">
      <h3>Illustrative setup sequence</h3>
      <PriceChart title="Liquidity, displacement and FVG example" moves={definition.setup.moves}
        annotations={definition.setup.annotations} zones={definition.setup.zones} />
    </section>
  </>;
}

function TableDiagram({ columns, rows }: Pick<Extract<DiagramDefinition, { kind: "table" }>, "columns" | "rows">) {
  const width = 700;
  const left = 30;
  const rowHeight = 54;
  const height = 60 + (rows.length + 1) * rowHeight;
  const columnWidth = width / columns.length;
  return <svg viewBox={`0 0 760 ${height}`} role="img" aria-label="Educational comparison table">
    <title>Educational reference table</title>
    <desc>Rows compare the specified concepts or checklist fields.</desc>
    <ChartGrid width={760} height={height} top={8} bottom={height - 8} />
    {[columns, ...rows].map((row, rowIndex) => {
      const y = 20 + rowIndex * rowHeight;
      return <g key={`row-${rowIndex}`}>
        <rect x={left} y={y} width={width} height={rowHeight} fill={rowIndex === 0 ? "#263449" : rowIndex % 2 ? "#172230" : "#121d29"} stroke="#35485a" />
        {row.map((cell, columnIndex) => {
          const x = left + columnIndex * columnWidth + 12;
          return <SvgText key={`${rowIndex}-${columnIndex}`} text={cell} x={x} y={y + 21} maximum={Math.floor((columnWidth - 24) / 7)} fontSize={rowIndex === 0 ? 13 : 12}
            fill={rowIndex === 0 ? palette.accent : palette.text} />;
        })}
      </g>;
    })}
  </svg>;
}

function PriceComparison({ panels }: { panels: Extract<DiagramDefinition, { kind: "comparison" }>["panels"] }) {
  return <div className="diagram-comparison">
    {panels.map((panel, index) => <section className="diagram-panel" key={`${panel.title}-${index}`}>
      <h3>{panel.title}</h3>
      <PriceChart title={panel.title} moves={panel.moves} annotations={panel.annotations} levels={panel.levels} zones={panel.zones}
        trendlines={panel.trendlines} wicks={panel.wicks} />
    </section>)}
  </div>;
}

function pathForSeries(values: (number | null)[], xFor: (index: number) => number, yFor: (value: number) => number, offset = 0) {
  let drawing = false;
  return values.map((value, index) => {
    if (value === null) { drawing = false; return ""; }
    const command = drawing ? "L" : "M";
    drawing = true;
    return `${command}${xFor(index + offset).toFixed(2)},${yFor(value).toFixed(2)}`;
  }).filter(Boolean).join(" ");
}

function IndicatorChart({ definition }: { definition: Extract<DiagramDefinition, { kind: "indicator" }> }) {
  const result = calculateIndicator(definition);
  const { bars, series, references = [], bands, histogram } = result;
  const isOscillator = definition.method === "rsi" || definition.method === "stochastic" || definition.method === "adx";
  const width = 920;
  const height = 430;
  const left = 52;
  const right = 760;
  const top = 58;
  const bottom = 342;
  const pointCount = bars.length + (definition.method === "ichimoku" ? 26 : 0);
  const xFor = (index: number) => left + index * (right - left) / (pointCount - 1);
  const allValues = series.flatMap((item) => item.values.filter((value): value is number => value !== null))
    .concat(references.map((reference) => reference.value))
    .concat(histogram?.filter((value): value is number => value !== null) ?? [])
    .concat(definition.method === "macd" ? [0] : [])
    .concat(bands ? bands.upper.concat(bands.lower).filter((value): value is number => value !== null) : []);
  const min = isOscillator ? 0 : Math.min(...allValues);
  const max = isOscillator ? 100 : Math.max(...allValues);
  const padding = isOscillator ? 0 : Math.max((max - min) * 0.1, 0.1);
  const floor = min - padding;
  const ceiling = max + padding;
  const yFor = (value: number) => bottom - (value - floor) * (bottom - top) / (ceiling - floor);
  const legendStart = 60;

  if (definition.method === "volume") {
    const maxVolume = Math.max(...bars.map((bar) => bar.volume));
    const maxTicks = Math.max(...bars.map((bar) => bar.tickActivity));
    return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Price, volume and tick-activity illustration">
      <title>Price, volume and tick-activity illustration</title>
      <desc>Price and volume are derived from a synthetic OHLCV dataset; tick activity is a separate synthetic proxy.</desc>
      <ChartGrid width={width} height={height} top={70} bottom={250} />
      <text x="52" y="42" fill={palette.text} fontSize="13">Close</text>
      <path d={pathForSeries(series[0].values, xFor, (value) => 70 + (max - value) * 170 / (max - min))} fill="none" stroke={palette.text} strokeWidth="2.5" />
      <text x="52" y="282" fill={palette.accent} fontSize="13">Synthetic traded volume</text>
      <text x="475" y="282" fill={palette.blue} fontSize="13">Tick-activity proxy</text>
      {bars.map((bar, index) => {
        const x = xFor(index);
        const barWidth = Math.max(3, (right - left) / bars.length * 0.58);
        return <g key={index}>
          <rect x={x - barWidth} y={390 - bar.volume / maxVolume * 90} width={barWidth} height={bar.volume / maxVolume * 90} fill={palette.accent} opacity=".75" />
          <rect x={x} y={390 - bar.tickActivity / maxTicks * 90} width={barWidth} height={bar.tickActivity / maxTicks * 90} fill={palette.blue} opacity=".75" />
        </g>;
      })}
      <line x1={left} y1="390" x2={right} y2="390" stroke={palette.grid} />
    </svg>;
  }

  const tr = definition.method === "atr" ? bars.map((bar, index) => index === 0 ? bar.high - bar.low : Math.max(bar.high - bar.low, Math.abs(bar.high - bars[index - 1].close), Math.abs(bar.low - bars[index - 1].close))) : [];
  const isMacd = definition.method === "macd";
  const isAtr = definition.method === "atr";
  const candleBars = definition.method === "fibonacci";
  const chartSeries: IndicatorSeries[] = series;
  return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${definition.method} calculated from synthetic OHLCV`}>
    <title>Calculated {definition.method.toUpperCase()} from synthetic OHLCV</title>
    <desc>{definition.purpose}</desc>
    <ChartGrid width={width} height={height} top={top} bottom={bottom} />
    {references.map((reference) => <g key={reference.label}>
      <line x1={left} y1={yFor(reference.value)} x2={right} y2={yFor(reference.value)} stroke={palette.muted} strokeDasharray="5 5" />
      <text x={right + 10} y={yFor(reference.value) - 4} fill={palette.muted} fontSize="10">{reference.label}</text>
    </g>)}
    {bands && (() => {
      const points = bands.upper.map((upper, index) => {
        const lower = bands.lower[index];
        if (upper === null || lower === null) return null;
        return { x: xFor(index), upper: yFor(upper), lower: yFor(lower) };
      }).filter((point): point is { x: number; upper: number; lower: number } => point !== null);
      if (!points.length) return null;
      const upperPath = points.map((point, index) => `${index ? "L" : "M"}${point.x},${point.upper}`).join(" ");
      const lowerPath = points.slice().reverse().map((point) => `L${point.x},${point.lower}`).join(" ");
      return <path d={`${upperPath} ${lowerPath} Z`} fill={palette.blue} opacity=".11" />;
    })()}
    {definition.method === "ichimoku" && (() => {
      const spanA = chartSeries.find((item) => item.name.startsWith("Senkou A"));
      const spanB = chartSeries.find((item) => item.name.startsWith("Senkou B"));
      if (!spanA || !spanB) return null;
      const points = spanA.values.map((value, index) => {
        const other = spanB.values[index];
        if (value === null || other === null) return null;
        return { x: xFor(index + 26), a: yFor(value), b: yFor(other) };
      }).filter((point): point is { x: number; a: number; b: number } => point !== null);
      if (!points.length) return null;
      const pathA = points.map((point, index) => `${index ? "L" : "M"}${point.x},${point.a}`).join(" ");
      const pathB = points.slice().reverse().map((point) => `L${point.x},${point.b}`).join(" ");
      return <path d={`${pathA} ${pathB} Z`} fill="#45a98d" opacity=".13" />;
    })()}
    {isAtr && tr.map((value, index) => {
      const barWidth = Math.max(2, (right - left) / bars.length * 0.45);
      return <rect key={index} x={xFor(index) - barWidth / 2} y={yFor(value)} width={barWidth} height={Math.max(bottom - yFor(value), 1)} fill={palette.blue} opacity=".26" />;
    })}
    {candleBars && bars.map((bar, index) => {
      const y = (value: number) => yFor(value);
      const x = xFor(index);
      const color = bar.close >= bar.open ? palette.bullish : palette.bearish;
      return <g key={index}>
        <line x1={x} y1={y(bar.high)} x2={x} y2={y(bar.low)} stroke={color} />
        <rect x={x - 3} y={y(Math.max(bar.open, bar.close))} width="6" height={Math.max(y(Math.min(bar.open, bar.close)) - y(Math.max(bar.open, bar.close)), 1)} fill={color} />
      </g>;
    })}
    {isMacd && histogram?.map((value, index) => value === null ? null : <rect key={index} x={xFor(index) - 2} y={yFor(Math.max(value, 0))} width="4" height={Math.max(Math.abs(yFor(value) - yFor(0)), 1)} fill={value >= 0 ? palette.bullish : palette.bearish} opacity=".55" />)}
    {chartSeries.map((item) => <path key={item.name} d={pathForSeries(item.values, xFor, yFor, item.offset)} fill="none" stroke={item.color} strokeWidth={item.name === "Close" ? 2 : 2.2} strokeLinejoin="round" strokeLinecap="round" />)}
    {definition.method === "ichimoku" && chartSeries.slice(1).map((item, index) => <text key={`${item.name}-legend`} x={legendStart + (index % 3) * 225} y={height - 38 + Math.floor(index / 3) * 17} fill={item.color} fontSize="11">{item.name}</text>)}
    {definition.method !== "ichimoku" && chartSeries.map((item, index) => <text key={`${item.name}-legend`} x={legendStart + index * 205} y={height - 28} fill={item.color} fontSize="12">{item.name}</text>)}
    {isAtr && <text x="780" y="70" fill={palette.muted} fontSize="10">TR bars</text>}
    {candleBars && <text x="52" y="28" fill={palette.muted} fontSize="11">Synthetic candles · anchors: dataset high / low</text>}
    <text x="52" y={height - 8} fill={palette.muted} fontSize="11">Synthetic dataset · period index</text>
  </svg>;
}

function DiagramGraphic({ definition }: { definition: DiagramDefinition }) {
  switch (definition.kind) {
    case "price":
      return <PriceChart title="Synthetic OHLC illustration" moves={definition.moves} annotations={definition.annotations} levels={definition.levels} zones={definition.zones}
        trendlines={definition.trendlines} wicks={definition.wicks} />;
    case "comparison":
      return <PriceComparison panels={definition.panels} />;
    case "sequence":
      return <SequenceDiagram steps={definition.steps} />;
    case "timeline":
      return <TimelineDiagram timezone={definition.timezone} events={definition.events} />;
    case "time-window-setup":
      return <TimeWindowSetup definition={definition} />;
    case "table":
      return <TableDiagram columns={definition.columns} rows={definition.rows} />;
    case "indicator":
      return <IndicatorChart definition={definition} />;
  }
}

export function EducationalDiagram({ title, variant }: Props) {
  const definition = diagramManifest[variant];
  const diagramKind = definition.kind;
  const note = definition.note ?? (definition.kind === "indicator" ? definition.note : "Synthetic illustration — not historical market data or a trading signal.");
  return <figure className="diagram educational-diagram" data-diagram={variant} data-diagram-kind={diagramKind} aria-label={`${title} illustration`}>
    <figcaption className="diagram-purpose">{definition.purpose}</figcaption>
    <DiagramGraphic definition={definition} />
    <figcaption>{note}</figcaption>
  </figure>;
}


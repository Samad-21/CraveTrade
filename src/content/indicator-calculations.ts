import type { IndicatorDiagram } from "./diagram-manifest";

export interface OhlcvBar {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  tickActivity: number;
}

export interface IndicatorSeries {
  name: string;
  color: string;
  values: (number | null)[];
  offset?: number;
}

export interface CalculatedIndicator {
  bars: OhlcvBar[];
  series: IndicatorSeries[];
  references?: { value: number; label: string }[];
  histogram?: (number | null)[];
  bands?: { upper: (number | null)[]; lower: (number | null)[] };
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function rollingMean(values: (number | null)[], period: number): (number | null)[] {
  return values.map((_, index) => {
    if (index < period - 1) return null;
    const window = values.slice(index - period + 1, index + 1);
    if (window.some((value) => value === null)) return null;
    return average(window.filter((value): value is number => value !== null));
  });
}

function rollingMidpoint(bars: OhlcvBar[], period: number): (number | null)[] {
  return bars.map((_, index) => {
    if (index < period - 1) return null;
    const window = bars.slice(index - period + 1, index + 1);
    return (Math.max(...window.map((bar) => bar.high)) + Math.min(...window.map((bar) => bar.low))) / 2;
  });
}

function ema(values: (number | null)[], period: number): (number | null)[] {
  const result: (number | null)[] = Array(values.length).fill(null);
  const alpha = 2 / (period + 1);
  let seed: number[] = [];
  let previous: number | null = null;
  values.forEach((value, index) => {
    if (value === null) return;
    if (previous === null) {
      seed.push(value);
      if (seed.length === period) {
        previous = average(seed);
        result[index] = previous;
      }
      return;
    }
    previous = alpha * value + (1 - alpha) * previous;
    result[index] = previous;
  });
  return result;
}

function wilder(values: (number | null)[], period: number): (number | null)[] {
  const result: (number | null)[] = Array(values.length).fill(null);
  let seed: number[] = [];
  let previous: number | null = null;
  values.forEach((value, index) => {
    if (value === null) return;
    if (previous === null) {
      seed.push(value);
      if (seed.length === period) {
        previous = average(seed);
        result[index] = previous;
      }
      return;
    }
    previous = (previous * (period - 1) + value) / period;
    result[index] = previous;
  });
  return result;
}

export function makeSyntheticOhlcv(spec: Pick<IndicatorDiagram, "seed" | "drift" | "amplitude">, length = 72): OhlcvBar[] {
  const phase = spec.seed / 37;
  const bars: OhlcvBar[] = [];
  let priorClose = 100 + (spec.seed % 19);
  for (let index = 0; index < length; index += 1) {
    const close = 100 + (spec.seed % 19) + spec.drift * index
      + Math.sin(index * 0.39 + phase) * spec.amplitude
      + Math.cos(index * 0.17 + phase * 1.7) * spec.amplitude * 0.42;
    const open = priorClose + Math.sin(index * 0.73 + phase) * spec.amplitude * 0.18;
    const high = Math.max(open, close) + 0.35 + Math.abs(Math.sin(index * 0.51 + phase)) * 0.8;
    const low = Math.min(open, close) - 0.3 - Math.abs(Math.cos(index * 0.47 + phase)) * 0.75;
    const volume = Math.round(900 + (spec.seed % 211) + index * 13 + Math.abs(close - open) * 280 + (index % 7) * 47);
    const tickActivity = Math.round(40 + (spec.seed % 23) + Math.abs(close - open) * 22 + (high - low) * 12 + (index % 5) * 8);
    bars.push({ open, high, low, close, volume, tickActivity });
    priorClose = close;
  }
  return bars;
}

function trueRange(bars: OhlcvBar[]): number[] {
  return bars.map((bar, index) => {
    if (index === 0) return bar.high - bar.low;
    const previousClose = bars[index - 1].close;
    return Math.max(bar.high - bar.low, Math.abs(bar.high - previousClose), Math.abs(bar.low - previousClose));
  });
}

function relativeStrengthIndex(closes: number[], period: number): (number | null)[] {
  const changes = closes.map((close, index) => index === 0 ? null : close - closes[index - 1]);
  const gains = changes.map((change) => change === null ? null : Math.max(change, 0));
  const losses = changes.map((change) => change === null ? null : Math.max(-change, 0));
  const averageGain = wilder(gains, period);
  const averageLoss = wilder(losses, period);
  return closes.map((_, index) => {
    if (averageGain[index] === null || averageLoss[index] === null) return null;
    const gain = averageGain[index] as number;
    const loss = averageLoss[index] as number;
    if (loss === 0) return 100;
    return 100 - 100 / (1 + gain / loss);
  });
}

function averageDirectionalIndex(bars: OhlcvBar[], period: number) {
  const plusMoves = bars.map((bar, index) => {
    if (index === 0) return null;
    const upward = bar.high - bars[index - 1].high;
    const downward = bars[index - 1].low - bar.low;
    return upward > downward && upward > 0 ? upward : 0;
  });
  const minusMoves = bars.map((bar, index) => {
    if (index === 0) return null;
    const upward = bar.high - bars[index - 1].high;
    const downward = bars[index - 1].low - bar.low;
    return downward > upward && downward > 0 ? downward : 0;
  });
  const smoothedRange = wilder([null, ...trueRange(bars).slice(1)], period);
  const smoothedPlus = wilder(plusMoves, period);
  const smoothedMinus = wilder(minusMoves, period);
  const plusDI = bars.map((_, index) => smoothedRange[index] && smoothedPlus[index] !== null
    ? 100 * (smoothedPlus[index] as number) / (smoothedRange[index] as number) : null);
  const minusDI = bars.map((_, index) => smoothedRange[index] && smoothedMinus[index] !== null
    ? 100 * (smoothedMinus[index] as number) / (smoothedRange[index] as number) : null);
  const dx = bars.map((_, index) => {
    const plus = plusDI[index];
    const minus = minusDI[index];
    if (plus === null || minus === null || plus + minus === 0) return null;
    return 100 * Math.abs(plus - minus) / (plus + minus);
  });
  return { plusDI, minusDI, adx: wilder(dx, period) };
}

function stochastic(bars: OhlcvBar[], period: number) {
  const percentK = bars.map((bar, index) => {
    if (index < period - 1) return null;
    const window = bars.slice(index - period + 1, index + 1);
    const high = Math.max(...window.map((item) => item.high));
    const low = Math.min(...window.map((item) => item.low));
    return high === low ? 0 : 100 * (bar.close - low) / (high - low);
  });
  return { percentK, percentD: rollingMean(percentK, 3) };
}

function seriesFromName(name: string, color: string, values: (number | null)[], offset = 0): IndicatorSeries {
  return { name, color, values, offset };
}

function computeIchimoku(bars: OhlcvBar[]) {
  const tenkan = rollingMidpoint(bars, 9);
  const kijun = rollingMidpoint(bars, 26);
  const spanA = bars.map((_, index) => tenkan[index] === null || kijun[index] === null ? null : ((tenkan[index] as number) + (kijun[index] as number)) / 2);
  const spanB = rollingMidpoint(bars, 52);
  const chikou = bars.map((bar) => bar.close);
  return { tenkan, kijun, spanA, spanB, chikou };
}

export function calculateIndicator(spec: IndicatorDiagram): CalculatedIndicator {
  const bars = makeSyntheticOhlcv(spec);
  const closes = bars.map((bar) => bar.close);
  const colors = { price: "#eef3f7", primary: "#e4b86e", secondary: "#80b7ff", tertiary: "#45a98d", quaternary: "#ef8b67" };
  switch (spec.method) {
    case "sma": {
      const sma5 = rollingMean(closes, 5);
      return { bars, series: [seriesFromName("Close", colors.price, closes), seriesFromName("SMA (5)", colors.primary, sma5)] };
    }
    case "ema": {
      const sma5 = rollingMean(closes, 5);
      const ema5 = ema(closes, 5);
      return { bars, series: [seriesFromName("Close", colors.price, closes), seriesFromName("EMA (5)", colors.primary, ema5), seriesFromName("SMA (5)", colors.secondary, sma5)] };
    }
    case "rsi":
      return { bars, series: [seriesFromName("RSI (5)", colors.primary, relativeStrengthIndex(closes, 5))], references: [{ value: 70, label: "70" }, { value: 50, label: "50" }, { value: 30, label: "30" }] };
    case "macd": {
      const fastEma = ema(closes, 5);
      const slowEma = ema(closes, 10);
      const macd = fastEma.map((fast, index) => fast === null || slowEma[index] === null ? null : fast - (slowEma[index] as number));
      const signal = ema(macd, 4);
      const histogram = macd.map((value, index) => value === null || signal[index] === null ? null : (value as number) - (signal[index] as number));
      return { bars, series: [seriesFromName("MACD", colors.primary, macd), seriesFromName("Signal", colors.secondary, signal)], histogram };
    }
    case "bollinger": {
      const middle = rollingMean(closes, 5);
      const upper: (number | null)[] = [];
      const lower: (number | null)[] = [];
      closes.forEach((_, index) => {
        if (index < 4) { upper.push(null); lower.push(null); return; }
        const window = closes.slice(index - 4, index + 1);
        const mean = average(window);
        const deviation = Math.sqrt(average(window.map((value) => (value - mean) ** 2)));
        upper.push(mean + deviation * 2);
        lower.push(mean - deviation * 2);
      });
      return { bars, series: [seriesFromName("Close", colors.price, closes), seriesFromName("SMA (5)", colors.primary, middle)], bands: { upper, lower } };
    }
    case "atr": {
      const tr = trueRange(bars);
      return { bars, series: [seriesFromName("True Range", colors.secondary, tr), seriesFromName("ATR (5)", colors.primary, wilder(tr, 5))] };
    }
    case "stochastic": {
      const values = stochastic(bars, 5);
      const percentD = rollingMean(values.percentK, 3);
      return { bars, series: [seriesFromName("%K (5)", colors.primary, values.percentK), seriesFromName("%D (3)", colors.secondary, percentD)], references: [{ value: 80, label: "80" }, { value: 50, label: "50" }, { value: 20, label: "20" }] };
    }
    case "adx": {
      const values = averageDirectionalIndex(bars, 5);
      return { bars, series: [seriesFromName("ADX (5)", colors.primary, values.adx), seriesFromName("+DI", colors.tertiary, values.plusDI), seriesFromName("−DI", colors.quaternary, values.minusDI)], references: [{ value: 25, label: "25 (reference)" }] };
    }
    case "vwap": {
      let totalVolume = 0;
      let totalPriceVolume = 0;
      const vwap = bars.map((bar) => {
        const typicalPrice = (bar.high + bar.low + bar.close) / 3;
        totalVolume += bar.volume;
        totalPriceVolume += typicalPrice * bar.volume;
        return totalPriceVolume / totalVolume;
      });
      return { bars, series: [seriesFromName("Close", colors.price, closes), seriesFromName("Cumulative VWAP", colors.primary, vwap)] };
    }
    case "fibonacci": {
      const high = Math.max(...bars.map((bar) => bar.high));
      const low = Math.min(...bars.map((bar) => bar.low));
      const range = high - low;
      const levels = [
        { ratio: 0, label: "0%" }, { ratio: 0.236, label: "23.6%" }, { ratio: 0.382, label: "38.2%" },
        { ratio: 0.5, label: "50%" }, { ratio: 0.618, label: "61.8%" }, { ratio: 0.786, label: "78.6%" },
        { ratio: 1, label: "100%" }, { ratio: 1.272, label: "127.2%" }, { ratio: 1.618, label: "161.8%" },
      ];
      return { bars, series: [seriesFromName("Close", colors.price, closes)], references: levels.map((level) => ({
        value: level.ratio <= 1 ? high - range * level.ratio : low + range * level.ratio,
        label: `${level.label} · ${level.ratio <= 1 ? "retracement" : "extension"}`,
      })) };
    }
    case "ichimoku": {
      const values = computeIchimoku(bars);
      return { bars, series: [
        seriesFromName("Close", colors.price, closes),
        seriesFromName("Tenkan-sen (9)", colors.primary, values.tenkan),
        seriesFromName("Kijun-sen (26)", colors.secondary, values.kijun),
        seriesFromName("Senkou A (26 forward)", colors.tertiary, values.spanA, 26),
        seriesFromName("Senkou B (52, 26 forward)", colors.quaternary, values.spanB, 26),
        seriesFromName("Chikou (26 back)", "#c5a5ff", values.chikou, -26),
      ] };
    }
    case "volume": {
      return { bars, series: [seriesFromName("Close", colors.price, closes)], references: [] };
    }
  }
}


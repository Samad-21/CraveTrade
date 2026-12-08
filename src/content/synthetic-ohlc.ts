export interface OhlcCandle {
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface WickOverrides {
  upper?: number[];
  lower?: number[];
}

export function buildSyntheticCandles(moves: number[], start = 100, wicks?: WickOverrides): OhlcCandle[] {
  let priorClose = start;
  return moves.map((move, index) => {
    const open = priorClose;
    const close = open + move;
    const upperWick = wicks?.upper?.[index] ?? 0.8;
    const lowerWick = wicks?.lower?.[index] ?? 0.8;
    const candle = {
      open,
      high: Math.max(open, close) + upperWick,
      low: Math.min(open, close) - lowerWick,
      close,
    };
    priorClose = close;
    return candle;
  });
}

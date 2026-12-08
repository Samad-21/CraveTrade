export function bodyRatio(open: number, close: number, high: number, low: number): number {
  const range = high - low;
  if (range === 0) return 0;
  return 100 * Math.abs(close - open) / range;
}

export function recoveryGain(drawdown: number): number {
  if (drawdown <= 0 || drawdown >= 1) throw new Error("Drawdown must be between zero and one");
  return drawdown / (1 - drawdown);
}

export function expectancy(winRate: number, averageWinR: number, averageLossR: number): number {
  return winRate * averageWinR - (1 - winRate) * averageLossR;
}

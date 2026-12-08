# Diagrams

Use explicit resource IDs in `diagram-manifest.ts` for every lesson and indicator. `ResourceContent` must render exactly one assigned diagram and must not add a fallback.

Price illustrations use valid synthetic OHLC data. Indicator illustrations use the synthetic OHLCV calculations in `indicator-calculations.ts`. Every diagram must include a clear educational purpose and a visible synthetic-data caution. Do not present synthetic charts as historical evidence or trading signals.

// utils/extractors/candleFeatureExtractor.js
// Extrahiert strukturierte Kerzenmerkmale (z.B. Dochtlängen, Bodygröße, Verhältnisse)
// Grundlage für regelbasierte Signalerkennung oder spätere ML-Features

export function extractCandleFeatures(candle) {
  if (!candle) return null;

  const { open, close, high, low, volume } = candle;

  const bodySize = Math.abs(close - open);
  const upperWick = high - Math.max(open, close);
  const lowerWick = Math.min(open, close) - low;
  const totalRange = high - low;

  return {
    open,
    close,
    high,
    low,
    volume,
    bodySize,
    upperWick,
    lowerWick,
    totalRange,
    bodyToRangeRatio: totalRange > 0 ? bodySize / totalRange : 0,
    lowerWickToBodyRatio: bodySize > 0 ? lowerWick / bodySize : 0,
    upperWickToBodyRatio: bodySize > 0 ? upperWick / bodySize : 0,
  };
}

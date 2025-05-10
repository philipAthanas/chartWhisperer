// Erkennt Shooting Star Kerzen (bärisches Reversal-Pattern) basierend auf oberen Luntenverhältnissen.
// Wird als Signalquelle in analyzeCandles eingebunden.

import { activeConfig } from "../../config/technicalAnalysisConfig.js";

export function detectShootingStar(candle) {
  const { open, close, high, low } = candle;

  const body = Math.abs(open - close);
  const totalRange = high - low;
  const upperShadow = high - Math.max(open, close);
  const lowerShadow = Math.min(open, close) - low;

  const wickRatio = activeConfig.shootingStar.wickToBodyRatio;

  const isSmallBody = body <= totalRange * 0.3;
  const hasLongUpperShadow = upperShadow >= body * wickRatio;
  const hasSmallLowerShadow = lowerShadow <= body;
  const isBearishClose = close < open;

  if (
    isSmallBody &&
    hasLongUpperShadow &&
    hasSmallLowerShadow &&
    isBearishClose
  ) {
    return "Sell";
  }

  return "Hold";
}

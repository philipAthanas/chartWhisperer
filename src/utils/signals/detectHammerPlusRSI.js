/**
 * Kombiniert Hammer-Pattern + RSI für bessere Signale
 * @param {Object} candle - Ein Candle-Objekt mit open, close, high, low, rsi
 * @returns {string} - "Buy" oder "Hold"
 */
import { activeConfig } from "../../config/technicalAnalysisConfig.js";

export function detectHammerPlusRSI(candle) {
  const { open, close, high, low, rsi } = candle;

  if (rsi === null || rsi === undefined || isNaN(rsi)) {
    return "Hold";
  }

  const body = Math.abs(open - close);
  const totalRange = high - low;
  const lowerShadow = Math.min(open, close) - low;
  const upperShadow = high - Math.max(open, close);

  const wickRatio = activeConfig.hammerPlusRsi.wickToBodyRatio;
  const rsiThreshold = activeConfig.hammerPlusRsi.rsiThreshold;

  const isSmallBody = body <= totalRange * 0.4;
  const hasLongLowerShadow = lowerShadow >= body * wickRatio;
  const hasSmallUpperShadow = upperShadow <= body;

  if (
    isSmallBody &&
    hasLongLowerShadow &&
    hasSmallUpperShadow &&
    rsi < rsiThreshold
  ) {
    return "Buy";
  }

  return "Hold";
}

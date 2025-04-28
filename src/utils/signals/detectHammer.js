import { activeConfig } from "../../config/technicalAnalysisConfig.js";

export function detectHammer(candle) {
  const { open, close, high, low } = candle;
  const body = Math.abs(open - close);
  const totalRange = high - low;
  const lowerShadow = Math.min(open, close) - low;
  const upperShadow = high - Math.max(open, close);

  const wickRatio = activeConfig.hammer.wickToBodyRatio || 1.0; // Falls config fehlt, fallback

  const isSmallBody = body <= totalRange * 0.5;
  const hasLongLowerShadow = lowerShadow >= body * wickRatio;
  const hasSmallUpperShadow = upperShadow <= body * wickRatio;

  const hasLongUpperShadow = upperShadow >= body * wickRatio;
  const hasSmallLowerShadow = lowerShadow <= body * wickRatio;

  console.log("🧪 detectHammer Debug:", {
    open,
    close,
    high,
    low,
    body,
    totalRange,
    lowerShadow,
    upperShadow,
    isSmallBody,
    hasLongLowerShadow,
    hasSmallUpperShadow,
    isHammerBuy: isSmallBody && hasLongLowerShadow && hasSmallUpperShadow,
    isHammerSell: isSmallBody && hasLongUpperShadow && hasSmallLowerShadow,
  });

  if (isSmallBody && hasLongLowerShadow && hasSmallUpperShadow) {
    return "Buy";
  }

  if (isSmallBody && hasLongUpperShadow && hasSmallLowerShadow) {
    return "Sell";
  }

  return "Hold";
}

import { activeConfig } from "@/config/technicalAnalysisConfig.js";

export function detectHammer(candle) {
  const { open, close, high, low } = candle;
  const body = Math.abs(open - close);
  const totalRange = high - low;
  const lowerShadow = Math.min(open, close) - low;
  const upperShadow = high - Math.max(open, close);

  const wickRatio = activeConfig.hammer.wickToBodyRatio;

  const isSmallBody = body <= totalRange * 0.5;
  const hasLongLowerShadow = lowerShadow >= body * wickRatio;
  const hasSmallUpperShadow = upperShadow <= body * wickRatio;

  if (isSmallBody && hasLongLowerShadow && hasSmallUpperShadow) {
    return "Buy";
  }

  // Umkehrsignal (inverted hammer oder shooting star für "Sell")
  const hasLongUpperShadow = upperShadow >= body * wickRatio;
  const hasSmallLowerShadow = lowerShadow <= body * wickRatio;

  if (isSmallBody && hasLongUpperShadow && hasSmallLowerShadow) {
    return "Sell";
  }

  return "Hold";
}

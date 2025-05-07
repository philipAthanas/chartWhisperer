import { activeConfig } from "../../config/technicalAnalysisConfig.js";

/**
 * Erkenne Hammer- oder Inverted-Hammer-Kerzenformationen.
 * Liefert "Buy", "Sell" oder "Hold" zurück.
 */
export function detectHammer(candle) {
  const { open, close, high, low } = candle;

  const body = Math.abs(open - close);
  const totalRange = high - low;
  const lowerShadow = Math.min(open, close) - low;
  const upperShadow = high - Math.max(open, close);

  const {
    wickToBodyRatio = 1.5, // realistisch: mindestens 1.5x so langer Schatten
    minBodySize = 0.05, // kleiner Körper reicht, aber nicht null
    minCandleRange = 0.2, // ganze Kerze braucht gewisse Spannweite
    maxUpperShadowFactor = 0.5, // obere Lunte muss klein bleiben
  } = activeConfig.hammer ?? {};

  // console.log("🔎 detectHammer debug", {
  //   open,
  //   close,
  //   high,
  //   low,
  //   body,
  //   totalRange,
  //   lowerShadow,
  //   upperShadow,
  //   wickToBodyRatio
  // });

  // ❌ Zu kleine Kerze oder Körper
  if (totalRange < minCandleRange || body < minBodySize) return "Hold";

  const isSmallBody = body <= totalRange * 0.4;
  const hasLongLowerShadow = lowerShadow >= body * wickToBodyRatio;
  const hasSmallUpperShadow = upperShadow <= body * maxUpperShadowFactor;

  const hasLongUpperShadow = upperShadow >= body * wickToBodyRatio;
  const hasSmallLowerShadow = lowerShadow <= body * maxUpperShadowFactor;

  // ✅ Klassischer Hammer (unten langer Schatten)
  if (isSmallBody && hasLongLowerShadow && hasSmallUpperShadow) {
    console.log("✅ HAMMER erkannt – Buy-Signal");
    return "Buy";
  }

  // ✅ Inverted Hammer / Shooting Star (oben langer Schatten)
  if (isSmallBody && hasLongUpperShadow && hasSmallLowerShadow) {
    console.log("✅ INVERTED HAMMER erkannt – Sell-Signal");
    return "Sell";
  }

  // console.log("🛑 Kein Hammer-Signal:", {
  //   isSmallBody,
  //   hasLongLowerShadow,
  //   hasSmallUpperShadow,
  //   hasLongUpperShadow,
  //   hasSmallLowerShadow,
  // });

  return "Hold";
}

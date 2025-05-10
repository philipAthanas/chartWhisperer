import { activeConfig } from "../../config/technicalAnalysisConfig.js";
// Kombiniert SMA-Cross (z.B. SMA10 über SMA20) mit RSI-Filter zur Signalbestätigung.
// Wird verwendet für Trendfolge- oder Reversal-Strategien mit Moving Averages.

/**
 * Erkenne SMA Cross kombiniert mit RSI für besseres Filtern von Signalen.
 * @param {Object} candle - Candle mit SMA und RSI Werten.
 * @returns {"Buy"|"Sell"|"Hold"} - Signal Empfehlung.
 */
export function detectSmaCrossWithRsi(candle) {
  if (!candle || candle.rsi === null) return "Hold";

  const { overbought, oversold, shortPeriod, longPeriod } =
    activeConfig.smaCross;

  const shortSma = candle[`sma${shortPeriod}`];
  const longSma = candle[`sma${longPeriod}`];

  if (shortSma === null || longSma === null) {
    return "Hold"; // Noch keine SMA-Daten vorhanden
  }

  // ⭐ Cross nach oben → Buy
  if (shortSma > longSma && candle.rsi < oversold) {
    console.log("🧪 SMA Cross Buy erkannt", {
      time: candle.time,
      shortSma,
      longSma,
      rsi: candle.rsi,
    });
    return "Buy";
  }

  // ⭐ Cross nach unten → Sell
  if (shortSma < longSma && candle.rsi > overbought) {
    console.log("🧪 SMA Cross Sell erkannt", {
      time: candle.time,
      shortSma,
      longSma,
      rsi: candle.rsi,
    });
    return "Sell";
  }

  return "Hold";
}

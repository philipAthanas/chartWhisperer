import { calculateRSI } from "@/utils/indicators/rsiCalculator";
import { calculateSMA } from "@/utils/indicators/movingAverageCalculator";
import { detectHammer } from "@/utils/signals/detectHammer";
import { detectHammerPlusRSI } from "@/utils/signals/detectHammerPlusRSI";
import { detectShootingStar } from "@/utils/signals/detectShootingStar";
import { detectSmaCrossWithRsi } from "@/utils/signals/detectSmaCrossWithRsi";

/**
 * Analysiert eine Liste von Candles mit den aktiven Strategien.
 * @param {Array} candles - Liste von Candles.
 * @param {Array} activeStrategies - Aktive Analyse-Strategien (z.B. hammer, shootingStar).
 * @returns {Array} - Analysierte Candles mit Signalen.
 */
export function analyzeCandles(candles, activeStrategies) {
  const closes = candles.map((c) => c.close);
  const rsiValues = calculateRSI(closes);
  const sma50 = calculateSMA(closes, 50);
  const sma200 = calculateSMA(closes, 200);

  return candles.map((candle, idx) => {
    const base = {
      ...candle,
      rsi: rsiValues[idx] ?? null,
      sma50: sma50[idx] ?? null,
      sma200: sma200[idx] ?? null,
    };

    let signal = "Hold";
    const sources = [];

    // ⭐ Shooting Star hat Priorität!
    if (activeStrategies.includes("shootingStar")) {
      const result = detectShootingStar(base);
      console.log("🧪 ShootingStar Check:", result, base);
      if (result !== "Hold") {
        signal = result;
        sources.push("shootingstar"); // <<< lowercase ohne Leerzeichen
      }
    }

    // Hammer wird nur geprüft, wenn nicht schon Shooting Star vorhanden
    if (
      activeStrategies.includes("hammer") &&
      !sources.includes("shootingstar")
    ) {
      const result = detectHammer(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("hammer"); // <<< lowercase
      }
    }

    // Hammer + RSI unabhängig
    if (activeStrategies.includes("hammerPlusRSI")) {
      const result = detectHammerPlusRSI(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("hammerplusrsi"); // <<< lowercase zusammen
      }
    }

    // SMA Cross unabhängig
    if (activeStrategies.includes("smaCrossWithRsi")) {
      const result = detectSmaCrossWithRsi(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("smacrosswithrsi"); // <<< lowercase zusammen
      }
    }

    return { ...base, signal, sources };
  });
}

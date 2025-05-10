// analyzeCandles.js
// eslint-disable-next-line no-irregular-whitespace
// Kernmodul zur Signalerkennung: wertet Candles basierend auf aktiven Strategien (z. B. Hammer, SMA-Cross) aus.
// Liefert ein Array mit Signal-Etiketten pro Candle, inkl. RSI- und SMA-Werten.

import { calculateRSI } from "@/utils/indicators/rsiCalculator.js";
import { calculateSMA } from "@/utils/indicators/movingAverageCalculator.js";
import { detectHammer } from "@/utils/signals/detectHammer.js";
import { detectHammerPlusRSI } from "@/utils/signals/detectHammerPlusRSI.js";
import { detectShootingStar } from "@/utils/signals/detectShootingStar.js";
import { detectSmaCrossWithRsi } from "@/utils/signals/detectSmaCrossWithRsi.js";

import { activeConfig } from "@/config/technicalAnalysisConfig.js";

/**
 * Analysiert eine Liste von Candles mit den aktiven Strategien.
 * @param {Array} candles - Liste von Candles.
 * @param {Array} activeStrategies - Aktive Analyse-Strategien (z.B. hammer, shootingStar).
 * @returns {Array} - Analysierte Candles mit Signalen.
 */
export function analyzeCandles(candles, activeStrategies) {
  const closes = candles.map((c) => c.close);
  const rsiValues = calculateRSI(closes);

  const smaPeriods = activeConfig.movingAverages.map((ma) => ma.value);
  const smaResults = {};

  for (const period of smaPeriods) {
    smaResults[`sma${period}`] = calculateSMA(closes, period);
  }
  return candles.map((candle, idx) => {
    const base = {
      ...candle,
      rsi: rsiValues[idx] ?? null,
      ...Object.fromEntries(
        smaPeriods.map((period) => [
          `sma${period}`,
          smaResults[`sma${period}`][idx] ?? null,
        ])
      ),
    };

    let signal = "Hold";
    const sources = [];

    // ⭐ Shooting Star hat Priorität!
    if (activeStrategies.includes("shootingStar")) {
      const result = detectShootingStar(base);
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

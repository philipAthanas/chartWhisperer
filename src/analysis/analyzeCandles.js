// analyzeCandles.js
// eslint-disable-next-line no-irregular-whitespace
// Kernmodul zur Signalerkennung: wertet Candles basierend auf aktiven Strategien (z. B. Hammer, SMA-Cross) aus.
// Liefert ein Array mit Signal-Etiketten pro Candle, inkl. RSI- und SMA-Werten.

import { calculateRSI } from "./indicators/rsiCalculator.js";
import { calculateSMA } from "./indicators/movingAverageCalculator.js";

import { detectHammer } from "./signals/detectHammer.js";
import { detectHammerPlusRSI } from "./signals/detectHammerPlusRSI.js";
import { detectShootingStar } from "./signals/detectShootingStar.js";
import { detectSmaCrossWithRsi } from "./signals/detectSmaCrossWithRsi";
import { detectGapFadeSignal } from "@/strategies/gapFade/detectGapFadeSignal.js";

import { activeConfig } from "@/config/technicalAnalysisConfig.js";

/**
 * Analysiert eine Liste von Candles mit den aktiven Strategien.
 * @param {Array} candles - Liste von Candles.
 * @param {Array} activeStrategies - Aktive Analyse-Strategien (z.B. "hammer", "gapfade").
 * @returns {Array} - Analysierte Candles mit RSI, SMA und Signalinformationen.
 */
export function analyzeCandles(candles, activeStrategies) {
  const closes = candles.map((c) => c.close);
  const rsiValues = calculateRSI(closes, activeConfig.rsi?.period ?? 7);

  const smaPeriods = activeConfig.movingAverages.map((ma) => ma.value);
  const smaResults = {};
  for (const period of smaPeriods) {
    smaResults[`sma${period}`] = calculateSMA(closes, period);
  }

  // Falls gapfade aktiv ist, berechne Signale separat
  const gapfadeSignals = activeStrategies.includes("gapfade")
    ? detectGapFadeSignal(candles, rsiValues)
    : [];

  return candles.map((candle, idx) => {
    const base = {
      ...candle,
      time: new Date(candle.time).toISOString(),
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

    console.log("🔍 Vergleiche GapFade", {
      baseTime: base.time,
      allGapTimes: gapfadeSignals.map((s) => s.time),
    });
    // Gapfade-Zuweisung (⚠️ wichtig: time vergleichen!)
    const matchingGapSignal = gapfadeSignals.find(
      (s) => new Date(s.time).getTime() === new Date(base.time).getTime()
    );
    if (matchingGapSignal) {
      signal = matchingGapSignal.type === "buy" ? "Buy" : "Sell";
      sources.push("gapfade");
      base.reason = matchingGapSignal.reason;
    }

    if (activeStrategies.includes("shootingStar")) {
      const result = detectShootingStar(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("shootingstar");
      }
    }

    if (
      activeStrategies.includes("hammer") &&
      !sources.includes("shootingstar")
    ) {
      const result = detectHammer(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("hammer");
      }
    }

    if (activeStrategies.includes("hammerPlusRSI")) {
      const result = detectHammerPlusRSI(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("hammerplusrsi");
      }
    }

    if (activeStrategies.includes("smaCrossWithRsi")) {
      const result = detectSmaCrossWithRsi(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("smacrosswithrsi");
      }
    }

    return { ...base, signal, sources };
  });
}

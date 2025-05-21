// analyzeCandles.js
// Kernmodul zur Signalerkennung: wertet Candles basierend auf aktiven Strategien aus (z.B. Hammer, SMA-Cross, GapFade)

import { calculateRSI } from "./indicators/rsiCalculator.js";
import { calculateSMA } from "./indicators/movingAverageCalculator.js";

import { detectHammer } from "./signals/detectHammer.js";
import { detectHammerPlusRSI } from "./signals/detectHammerPlusRSI.js";
import { detectShootingStar } from "./signals/detectShootingStar.js";
import { detectSmaCrossWithRsi } from "./signals/detectSmaCrossWithRsi.js";
import { detectGapFadeSignal } from "../strategies/gapFade/detectGapFadeSignal.js";

import { activeConfig } from "../config/technicalAnalysisConfig.js";

/**
 * Analysiert Candle-Daten auf technische Signale basierend auf den aktivierten Strategien.
 * @param {Array} candles - Liste von Candle-Objekten
 * @param {Array<string>} activeStrategies - Liste aktiver Strategien (z.B. ["hammer", "gapfade"])
 * @returns {Array} - Liste der Candle-Objekte inkl. Signalen und Indikatoren
 */
export function analyzeCandles(candles, activeStrategies = []) {
  console.log("🔧 Aktive Strategien:", activeStrategies);
  if (!Array.isArray(candles) || candles.length === 0) return [];

  const closes = candles.map((c) => c.close);

  // ➕ Technische Indikatoren berechnen
  const rsiValues = calculateRSI(closes, activeConfig.rsi?.period ?? 7);
  const smaPeriods = activeConfig.movingAverages.map((ma) => ma.value);

  const smaResults = {};
  for (const period of smaPeriods) {
    smaResults[`sma${period}`] = calculateSMA(closes, period);
  }

  // 🌀 Optional: GapFade-Signale vorberechnen
  let gapfadeSignals = [];
  if (activeStrategies.includes("gapfade")) {
    gapfadeSignals = detectGapFadeSignal(candles, rsiValues);
  }

  // 🔍 Hauptanalyse: Signale pro Candle erkennen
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

    // 🚫 GapFade (nur wenn aktiv)
    if (activeStrategies.includes("gapfade")) {
      const matchingGap = gapfadeSignals.find(
        (s) => new Date(s.time).getTime() === new Date(base.time).getTime()
      );
      if (matchingGap) {
        signal = matchingGap.type === "buy" ? "Buy" : "Sell";
        sources.push("gapfade");
        base.reason = matchingGap.reason;
      }
    }

    // 🔨 Hammer
    if (activeStrategies.includes("hammer")) {
      const result = detectHammer(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("hammer");
      }
    }

    // 🌠 Shooting Star
    if (activeStrategies.includes("shootingstar")) {
      const result = detectShootingStar(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("shootingstar");
      }
    }

    // 📉 SMA-Cross mit RSI
    if (activeStrategies.includes("smacrosswithrsi")) {
      const result = detectSmaCrossWithRsi(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("smacrosswithrsi");
      }
    }

    // 🔨+📈 HammerPlusRSI
    if (activeStrategies.includes("hammerplusrsi")) {
      const result = detectHammerPlusRSI(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("hammerplusrsi");
      }
    }

    return {
      ...base,
      signal,
      sources,
    };
  });
}

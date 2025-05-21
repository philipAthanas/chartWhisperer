import { createSyntheticPreviousClose } from "../utils/generateSyntheticCandle.js";
import { getGapFadeAnnotations } from "./getGapFadeAnnotations.js"; // 🆕

/**
 * Wandelt analysierte Gap-Fade-Signale in Chart-kompatible Objekte um
 * @param {Array<Object>} analyzed - Liste analysierter Candles mit GapFade-Signalen
 * @returns {Object} datasets & annotations für Chart.js
 */
export function getGapFadeVisuals(analyzed = []) {
  const datasets = analyzed
    .filter((candle) => candle.signal === "GapFade")
    .map((candle) => ({
      type: "point",
      time: candle.time,
      color: "purple",
      label: "Gap-Fade",
      radius: 6,
      borderWidth: 2,
    }));

  const annotations = getGapFadeAnnotations(analyzed); // 🆕

  return {
    datasets,
    annotations,
  };
}

/**
 * Fügt – falls vorhanden – eine synthetische Candle am Anfang des Tages ein.
 * Diese stellt den Schlusskurs des Vortags dar, was für GapFade-Bewertungen notwendig ist.
 * @param {Array} todayCandles - Die Candles des aktuellen Tages
 * @param {Object} grouped - Nach Datum gruppierte Candles
 * @param {string} date - Das aktuelle Tagesdatum (YYYY-MM-DD)
 * @returns {Array} - Modifizierte Candle-Liste
 */
export function injectSyntheticCandles(todayCandles, grouped, date) {
  const previousDay = Object.keys(grouped)
    .filter((d) => d < date)
    .sort()
    .pop();

  const prevDayCandles = grouped[previousDay];
  const lastPrevCandle = prevDayCandles?.[prevDayCandles.length - 1];

  if (lastPrevCandle) {
    const synthetic = createSyntheticPreviousClose(lastPrevCandle);
    return [synthetic, ...todayCandles];
  }

  return todayCandles;
}

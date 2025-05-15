import { createGapFadeDataset } from "../chart/createGapFadeDataset.js";
import { getGapFadeAnnotations } from "../chart/getGapFadeAnnotations.js";
import { createSyntheticPreviousClose } from "../utils/generateSyntheticCandle.js";

/**
 * Liefert die Chart-spezifischen Visuals für GapFade.
 * Wird vom visualStrategyManager verwendet.
 */
export function getGapFadeVisuals(candles) {
  return {
    datasets: createGapFadeDataset(candles),
    annotations: getGapFadeAnnotations(candles),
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

// /src/utils/indicators/rsiCalculator.js
// Berechnet den RSI (Relative Strength Index) für ein Array von Schlusskursen.
// Wird in Strategien wie Hammer+RSI oder Gap-Fade zur Überkauft-/Überverkauft-Erkennung genutzt.

/**
 * Berechnet den RSI (Relative Strength Index) für eine Reihe von Candles
 * @param {Array} candles - Liste von Candles [{ close, ... }, { close, ... }]
 * @param {number} period - Standard: 14
 * @returns {Array} RSI-Werte in Prozent (0–100), gleiche Länge wie candles (erste Einträge können null sein)
 */
export function calculateRSI(closes, period = 14) {
  if (closes.length < period) {
    return closes.map(() => null); // Zuwenig Daten ➔ Nur Nulls
  }

  let gains = 0;
  let losses = 0;

  // Initialer Durchschnitt
  for (let i = 1; i <= period; i++) {
    const change = closes[i] - closes[i - 1];
    if (change >= 0) {
      gains += change;
    } else {
      losses -= change;
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  const rsiValues = closes.map((_, idx) => {
    if (idx < period) {
      return null;
    }
    const change = closes[idx] - closes[idx - 1];
    const gain = Math.max(change, 0);
    const loss = Math.max(-change, 0);

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - 100 / (1 + rs);
  });

  return rsiValues;
}

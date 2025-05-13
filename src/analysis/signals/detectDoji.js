// /utils/signals/detectDoji.js
// Einfache Heuristik für Doji-Erkennung: sehr kleiner Candle-Body

export function detectDoji(candle) {
  if (
    !candle ||
    typeof candle.open !== "number" ||
    typeof candle.close !== "number"
  ) {
    return "Hold";
  }

  const bodySize = Math.abs(candle.open - candle.close);
  const range = candle.high - candle.low;

  if (range === 0) return "Hold";

  const bodyToRangeRatio = bodySize / range;

  // Schwellenwert: Doji, wenn Body < 10% der Candle-Range
  return bodyToRangeRatio < 0.1 ? "Buy" : "Hold"; // "Buy" als Dummy – Strategie entscheidet Richtung
}

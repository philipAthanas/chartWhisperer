/**
 * Kombiniert Hammer-Pattern + RSI für bessere Signale
 * @param {Object} candle - Ein Candle-Objekt mit open, close, high, low, rsi
 * @returns {string} - "Buy" oder "Hold"
 */
export function detectHammerPlusRSI(candle) {
  const { open, close, high, low, rsi } = candle;

  // Falls RSI noch nicht existiert
  if (rsi === null || rsi === undefined || isNaN(rsi)) {
    return "Hold";
  }

  const body = Math.abs(open - close);
  const totalRange = high - low;
  const lowerShadow = Math.min(open, close) - low;
  const upperShadow = high - Math.max(open, close);

  const isSmallBody = body <= totalRange * 0.4;
  const hasLongLowerShadow = lowerShadow >= body * 1.5;
  const hasSmallUpperShadow = upperShadow <= body;

  // ⭐ WICHTIG: RSI < 50 statt 30
  if (isSmallBody && hasLongLowerShadow && hasSmallUpperShadow && rsi < 50) {
    return "Buy";
  }

  return "Hold";
}

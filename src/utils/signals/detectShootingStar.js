export function detectShootingStar(candle) {
  const { open, close, high, low } = candle;

  const body = Math.abs(open - close);
  const totalRange = high - low;
  const upperShadow = high - Math.max(open, close);
  const lowerShadow = Math.min(open, close) - low;

  // Bedingungen für Shooting Star (lockere Regeln)
  const isSmallBody = body <= totalRange * 0.3; // Body klein im Verhältnis zur Gesamtkerze
  const hasLongUpperShadow = upperShadow >= body * 2; // langer oberer Schatten
  const hasSmallLowerShadow = lowerShadow <= body; // kleiner oder kein unterer Schatten
  const isBearishClose = close < open; // Kerze sollte tendenziell rot sein

  if (
    isSmallBody &&
    hasLongUpperShadow &&
    hasSmallLowerShadow &&
    isBearishClose
  ) {
    return "Sell"; // Shooting Star ➔ Verkaufssignal
  }

  return "Hold";
}

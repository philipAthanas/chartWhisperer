export function detectHammer(candle) {
  const { open, close, high, low } = candle;
  const body = Math.abs(open - close);
  const totalRange = high - low;
  const lowerShadow = Math.min(open, close) - low;
  const upperShadow = high - Math.max(open, close);

  const isSmallBody = body <= totalRange * 0.5; // etwas lockerer: 50% statt 40%
  const hasLongLowerShadow = lowerShadow >= body * 1.2; // etwas lockerer: 1.2x statt 1.5x
  const hasSmallUpperShadow = upperShadow <= body * 1.2; // kleiner als Körper (leicht angepasst)

  if (isSmallBody && hasLongLowerShadow && hasSmallUpperShadow) {
    return "Buy";
  }

  // NEU: Umkehrsignal (inverted hammer oder shooting star für "Sell")
  const hasLongUpperShadow = upperShadow >= body * 1.2;
  const hasSmallLowerShadow = lowerShadow <= body * 1.2;

  if (isSmallBody && hasLongUpperShadow && hasSmallLowerShadow) {
    return "Sell";
  }

  return "Hold";
}

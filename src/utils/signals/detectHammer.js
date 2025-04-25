export function detectHammer(candle) {
  const { open, close, high, low } = candle;
  const body = Math.abs(open - close);
  const totalRange = high - low;
  const lowerShadow = Math.min(open, close) - low;
  const upperShadow = high - Math.max(open, close);

  // LOCKERER:
  const isSmallBody = body <= totalRange * 0.4; // vorher vielleicht 0.25
  const hasLongLowerShadow = lowerShadow >= body * 1.5; // vorher 2x
  const hasSmallUpperShadow = upperShadow <= body; // vorher strenger

  if (isSmallBody && hasLongLowerShadow && hasSmallUpperShadow) {
    return "Buy";
  }
  return "Hold";
}

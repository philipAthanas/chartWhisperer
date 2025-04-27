export function detectSmaCrossWithRsi(candle) {
  if (!candle || candle.rsi === null || candle.sma50 === null) return "Hold";

  if (candle.close > candle.sma50 && candle.rsi < 30) {
    return "Buy";
  }
  if (candle.close < candle.sma50 && candle.rsi > 70) {
    return "Sell";
  }
  return "Hold";
}

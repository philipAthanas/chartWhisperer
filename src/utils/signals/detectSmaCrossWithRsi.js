import { activeConfig } from "@/config/technicalAnalysisConfig";

export function detectSmaCrossWithRsi(candle) {
  if (!candle || candle.rsi === null || candle.sma50 === null) return "Hold";

  const { overbought, oversold } = activeConfig.smaCross;

  if (candle.close > candle.sma50 && candle.rsi < oversold) {
    return "Buy";
  }
  if (candle.close < candle.sma50 && candle.rsi > overbought) {
    return "Sell";
  }

  return "Hold";
}

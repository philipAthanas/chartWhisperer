import { calculateRSI } from "@/indicators/rsiCalculator";

/**
 * Gap-Fade-Strategie (Short only) – Mock-Version mit RSI + Gap-Detection
 */
export function simulateGapFadeStrategy({
  candles,
  capital = 10000,
  riskPct = 1,
}) {
  const trades = [];
  const rsiValues = calculateRSI(
    candles.map((c) => c.close),
    2
  ); // RSI(2)
  const previousClose = candles[0].close;

  for (let i = 1; i < candles.length - 1; i++) {
    const current = candles[i];
    const rsi = rsiValues[i];

    const gapPercent = ((current.open - previousClose) / previousClose) * 100;

    if (gapPercent > 0.5 && rsi > 85) {
      const confirm = candles[i + 1];
      const entry = current.open;
      const stop = entry + entry * 0.003;
      const target = previousClose;
      const stopDist = stop - entry;
      const risk = capital * (riskPct / 100);
      const quantity = Math.floor(risk / stopDist);

      trades.push({
        symbol: "MOCK",
        type: "sell",
        entryPrice: entry,
        exitPrice: target,
        stopPrice: stop,
        quantity,
        time: confirm.time,
        rsi,
        reason: "GapFade short entry",
      });
    }
  }

  return trades;
}

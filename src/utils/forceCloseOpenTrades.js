/**
 * Schliesst alle offenen Trades zum Ende des Handelstags mit der letzten Candle.
 * Nützlich für Backtests, damit keine "hängenden" Trades ausgewertet werden.
 *
 * @param {Array} trades - Liste von Trade-Objekten
 * @param {Array} candles - Liste analysierter Candles (z.B. von analyzeCandles)
 * @returns {Array} Trades mit ggf. ergänzt geschlossenem Exit
 */
export function forceCloseOpenTrades(trades, candles) {
  if (
    !Array.isArray(trades) ||
    !Array.isArray(candles) ||
    candles.length === 0
  ) {
    console.warn("⚠️ forceCloseOpenTrades: Ungültige Eingabedaten.");
    return trades;
  }

  const lastCandle = candles[candles.length - 1];

  return trades.map((trade) => {
    const alreadyClosed = trade.exitPrice !== null && trade.exitTime !== null;

    if (alreadyClosed) return trade;

    return {
      ...trade,
      exitPrice: lastCandle.close,
      exitTime:
        lastCandle.time || lastCandle.timestamp || new Date().toISOString(),
      exitReason: "fallback-daily-close",
    };
  });
}

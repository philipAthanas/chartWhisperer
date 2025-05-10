// Führt eine simulierte Ausführung der Gap-Fade-Strategie über Candles durch
// Nutzt die Strategie aus gapFadeStrategy.js und loggt Trades

import { orderManager } from "../order/orderManager.js";
import { tradeLogger } from "../order/tradeLogger.js";
import { mockIntradayData } from "../data/mockIntradayData.js";
import { detectGapFadeSignal } from "./gapFadeStrategy.js";

export function simulateGapFadeStrategy() {
  console.log("🚀 Starte Gap-Fade-Strategie-Simulation...");
  orderManager.reset();
  tradeLogger.clearLog();

  const candles = mockIntradayData;

  // 🧪 Dummy-RSI für jede Candle (optional: aus realer Berechnung)
  const dummyRSI = candles.map((c) => c.rsi2 ?? 90);

  const signals = detectGapFadeSignal(candles, dummyRSI);
  if (signals.length === 0) {
    console.log("ℹ️ Kein Gap-Fade-Signal erkannt.");
    return;
  }

  const signal = signals[0]; // Für Demo: nur erstes Signal handeln

  const trade = orderManager.openTrade({
    symbol: "TEST",
    type: signal.type,
    entryPrice: signal.entryPrice,
    quantity: 1,
    time: signal.time,
    stopLossPrice: signal.stopLoss,
    source: "GapFadeV1",
  });

  const exitPrice =
    signal.target < signal.entryPrice ? signal.target : signal.stopLoss;

  orderManager.closeTrade(trade, exitPrice, "2025-05-07T10:00:00");
  tradeLogger.logTrade(trade);

  console.log("✅ Gap-Fade Trade abgeschlossen:", {
    entry: signal.entryPrice,
    stop: signal.stopLoss,
    target: signal.target,
    result: trade.pnl,
  });
}

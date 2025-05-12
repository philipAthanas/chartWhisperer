// /strategies/test-strategies/simulateGapFadeStrategy.js
// Führt eine simulierte Ausführung der Gap-Fade-Strategie durch
// Basierend auf Entry/Exit-Logik von detectGapFadeSignal.js

import { orderManager } from "@/order/orderManager.js";
import { tradeLogger } from "@/order/tradeLogger.js";
import { mockIntradayData } from "@/data/mockIntradayData.js";
import { detectGapFadeSignal } from "../detectGapFadeSignal.js";

export function simulateGapFadeStrategy() {
  console.log("🚀 Starte Gap-Fade-Strategie-Simulation...");
  orderManager.reset();
  tradeLogger.clearLog();

  const candles = mockIntradayData;

  const signals = detectGapFadeSignal(candles);
  if (signals.length === 0) {
    console.log("ℹ️ Kein Gap-Fade-Signal erkannt.");
    return;
  }

  // 🧪 Nur das erste Signal handeln – für MVP
  const signal = signals[0];

  const trade = orderManager.openTrade({
    symbol: "SPY", // oder aus Kontext ableitbar
    type: signal.type,
    entryPrice: signal.entryPrice,
    quantity: 1, // TODO: dynamisch per RiskManager
    time: signal.time,
    stopLossPrice: signal.stopLoss,
    source: signal.strategyId,
  });

  const hitTP =
    signal.type === "buy"
      ? signal.target > signal.entryPrice
      : signal.target < signal.entryPrice;

  const exitPrice = hitTP ? signal.target : signal.stopLoss;
  const exitTime = "2025-05-07T10:00:00"; // Platzhalter

  orderManager.closeTrade(trade, exitPrice, exitTime);

  // 🔍 Metadaten anhängen für spätere Analyse
  trade.reason = signal.reason;
  tradeLogger.logTrade(trade);

  console.log("✅ Gap-Fade Trade abgeschlossen:");
  console.table({
    Entry: trade.entryPrice,
    Stop: trade.stopLossPrice,
    Target: signal.target,
    Outcome: trade.pnl.toFixed(2),
    ...signal.reason,
  });
}

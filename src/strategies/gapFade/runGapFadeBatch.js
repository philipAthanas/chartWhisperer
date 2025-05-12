// 📂 /src/order/tests/runGapFadeBatch.js
// Führt eine Batch-Simulation der Gap-Fade-Strategie gegen Mock-Daten durch – inklusive Kapital- und Risikomanagement.
// Nutzt: detectGapFadeSignal() + riskManager + orderManager + tradeLogger

import { orderManager } from "../../order/orderManager.js";
import { tradeLogger } from "../../order/tradeLogger.js";
import { detectGapFadeSignal } from "../../strategies/gapFadeStrategy.js";
import { mockIntradayData } from "../../data/mockIntradayData.js";
import { riskManager } from "../../order/riskManager.js";

// 📦 Init
orderManager.reset();
tradeLogger.clearLog();
riskManager.setCapital(10000); // optional: Startkapital

console.log("🚀 Batch-Test Gap-Fade...");

// 🔧 Dummy RSI-Werte für die ersten drei Candles
const rsi = [50, 88, 75]; // Candle 1 = 88 (overbought), Candle 2 = 75 (still high)

for (let i = 2; i < mockIntradayData.length; i++) {
  const windowCandles = mockIntradayData.slice(i - 2, i + 1);
  const rsiWindow = rsi.slice(i - 2, i + 1);

  const signals = detectGapFadeSignal(windowCandles, rsiWindow);
  if (!signals.length) continue;

  const signal = signals[0];

  const { quantity } = riskManager.calculatePositionSize(
    signal.entryPrice,
    signal.stopLoss
  );

  if (quantity <= 0) {
    console.log("⚠️ Keine Position möglich bei Signal:", signal);
    continue;
  }

  const trade = orderManager.openTrade({
    symbol: "TEST",
    type: signal.type,
    entryPrice: signal.entryPrice,
    quantity,
    time: signal.time,
    stopLossPrice: signal.stopLoss,
    source: "GapFadeV1",
  });

  orderManager.closeTrade(trade, signal.target, signal.time);
  riskManager.applyPnL(trade.pnl);
}

// 📈 Ergebnis
console.log("📦 Alle Trades:");
console.table(tradeLogger.getLoggedTrades());

console.log("💰 Gesamtgewinn:", orderManager.calculateTotalProfit().toFixed(2));
console.log("🏦 Kapitalstand:", riskManager.getCapital().toFixed(2));

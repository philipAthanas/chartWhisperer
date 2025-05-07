// 📂 src/order/tests/runGapFadeBatch.js

import { orderManager } from "../orderManager.js";
import { tradeLogger } from "../tradeLogger.js";
import { detectGapFadeSignal } from "../../strategies/gapFadeStrategy.js";
import { calculateRSI } from "../../utils/indicators/rsiCalculator.js";
import { mockIntradayData } from "../../data/mockIntradayData.js";

orderManager.reset();
tradeLogger.clearLog();

console.log("🚀 Batch-Test Gap-Fade...");

const closePrices = mockIntradayData.map((c) => c.close);
const rsi = calculateRSI(closePrices, 2);

for (let i = 2; i < mockIntradayData.length; i++) {
  const windowCandles = mockIntradayData.slice(i - 2, i + 1);
  const rsiWindow = rsi.slice(i - 2, i + 1);

  const signals = detectGapFadeSignal(windowCandles, rsiWindow);
  if (!signals.length) continue;

  const signal = signals[0];

  const trade = orderManager.openTrade({
    symbol: "TEST",
    type: signal.type,
    entryPrice: signal.entryPrice,
    quantity: 1,
    time: signal.time,
    stopLossPrice: signal.stopLoss,
    source: "GapFadeV1",
  });

  const outcome = signal.target;
  orderManager.closeTrade(trade, outcome, signal.time);
}

console.log("📦 Alle Trades:");
console.table(tradeLogger.getLoggedTrades());

console.log("💰 Gesamtgewinn:", orderManager.calculateTotalProfit().toFixed(2));

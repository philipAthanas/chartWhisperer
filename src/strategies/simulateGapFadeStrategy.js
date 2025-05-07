// 📂 /strategies/simulateGapFadeStrategy.js

import { orderManager } from "../order/orderManager.js";
import { tradeLogger } from "../order/tradeLogger.js";
import { mockIntradayData } from "../data/mockIntradayData.js";

// GAP-Fade-Strategie (Short bei überkauftem Up-Gap)
export function simulateGapFadeStrategy() {
  console.log("🚀 Starte Gap-Fade-Strategie-Simulation...");

  const candles = mockIntradayData;

  if (candles.length < 2) {
    console.warn("❌ Nicht genug Daten für Simulation.");
    return;
  }

  const prevClose = candles[0].close;
  const openCandle = candles[1];
  const confirmCandle = candles[2];

  // 1. SETUP-Prüfung
  const gapPercent = ((openCandle.open - prevClose) / prevClose) * 100;
  const isGapUp = gapPercent > 0.5;
  const isRSIOverbought = openCandle.rsi2 >= 85;

  if (!isGapUp || !isRSIOverbought) {
    console.log("ℹ️ Kein Setup: Gap oder RSI-Bedingung nicht erfüllt.");
    return;
  }

  // 2. ENTRY-Bedingung
  const confirmBearish = confirmCandle.close < confirmCandle.open;
  const rsiStillHigh = confirmCandle.rsi2 >= 70;

  if (!confirmBearish || !rsiStillHigh) {
    console.log(
      "ℹ️ Kein Entry: Kein bearishes Muster oder RSI nicht mehr hoch."
    );
    return;
  }

  // 3. Trade Setup (Short)
  const entryPrice = confirmCandle.close;
  const stopLoss = entryPrice * 1.003; // +0.3%
  const target = prevClose; // Gap-Close

  const trade = orderManager.openTrade({
    symbol: "TEST",
    type: "sell",
    entryPrice,
    quantity: 1,
    time: confirmCandle.time,
    stopLossPrice: stopLoss,
    source: "GapFadeV1",
  });

  // Simuliere Ziel oder SL erreichen
  if (target < entryPrice) {
    orderManager.closeTrade(trade, target, "2025-05-07T10:00:00");
  } else {
    orderManager.closeTrade(trade, stopLoss, "2025-05-07T10:00:00");
  }

  tradeLogger.logTrade(trade);

  console.log("✅ Gap-Fade Trade abgeschlossen:", {
    entry: entryPrice,
    stop: stopLoss,
    target,
    result: trade.pnl,
  });
}

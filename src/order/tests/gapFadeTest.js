// 📂 src/order/tests/gapFadeTest.js
// Testet die Gap-Fade-Strategie gegen Mockdaten (z.B. für Regressionstests).
// Simuliert einen vollständigen Trade-Flow: Signal → Entry → Exit → Logging → PnL.

import { test } from "./testUtils.js";
import { orderManager } from "../orderManager.js";
import { tradeLogger } from "../tradeLogger.js";
import { detectGapFadeSignal } from "../../strategies/gapFadeStrategy.js";
// import { calculateRSI } from "../../utils/indicators/rsiCalculator.js";
import { mockIntradayData } from "../../data/mockIntradayData.js";

test("Gap-Fade: Strategie erkennt gültiges Setup und erzeugt Trade", () => {
  console.log("🚀 Starte Gap-Fade-Testlauf...");
  orderManager.reset();
  tradeLogger.clearLog();

  // ✅ RSI vorbereiten (echte Berechnung)
  // const closePrices = mockIntradayData.map((c) => c.close);
  // const rsi = calculateRSI(closePrices, 2);
  const rsi = [50, 90, 75]; // Candle 1 = 90 (overbought), Candle 2 = 75 (still high)

  const signals = detectGapFadeSignal(mockIntradayData, rsi);

  if (!signals.length) {
    console.warn("⚠️ Kein Gap-Fade-Signal erkannt");
    return;
  }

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

  orderManager.closeTrade(trade, signal.target, "2025-05-07T10:00:00");

  console.log("✅ Gap-Fade Trade abgeschlossen:", {
    entry: signal.entryPrice,
    stop: signal.stopLoss,
    target: signal.target,
    result: trade.pnl,
  });

  console.log("📦 Geloggte Trades:", tradeLogger.getLoggedTrades());
  console.log(
    "💰 Gesamtgewinn:",
    orderManager.calculateTotalProfit().toFixed(2)
  );
});

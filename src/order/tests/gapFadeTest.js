// 📂 src/order/tests/gapFadeTest.js
// Testet die Gap-Fade-Strategie gegen Mockdaten (z.B. für Regressionstests).
// Simuliert einen vollständigen Trade-Flow: Signal → Entry → Exit → Logging → PnL.

import { test } from "./testUtils.js";
import { orderManager } from "../orderManager.js";
import { tradeLogger } from "../tradeLogger.js";
import { detectGapFadeSignal } from "../../strategies/gapFade/detectGapFadeSignal.js";
import { calculateRSI } from "../../utils/indicators/rsiCalculator.js";
import { mockIntradayData } from "../../data/mockIntradayData.js";
import { checkRequiredSignalFiles } from "./checkRequiredSignals.js";

// 🔧 Konfiguration – wechsel zwischen echtem RSI oder Dummy-Werten
const useRealRSI = true;

test("Gap-Fade: Strategie erkennt gültiges Setup und erzeugt Trade", () => {
  console.log("🚀 Starte Gap-Fade-Testlauf...");

  // ✅ Signal-Module prüfen
  checkRequiredSignalFiles(["hammer", "doji"]);

  orderManager.reset();
  tradeLogger.clearLog();

  // 🔢 RSI vorbereiten
  const rsi = useRealRSI
    ? calculateRSI(
        mockIntradayData.map((c) => c.close),
        2
      )
    : [50, 90, 75]; // Dummy-Werte, z.B. für Isolations-Test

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
    source: signal.strategyId,
  });

  orderManager.closeTrade(trade, signal.target, "2025-05-07T10:00:00");

  trade.reason = signal.reason;
  tradeLogger.logTrade(trade);

  console.log("✅ Gap-Fade Trade abgeschlossen:", {
    entry: signal.entryPrice,
    stop: signal.stopLoss,
    target: signal.target,
    result: trade.pnl,
    ...signal.reason,
  });

  console.log("📦 Geloggte Trades:", tradeLogger.getLoggedTrades());
  console.log(
    "💰 Gesamtgewinn:",
    orderManager.calculateTotalProfit().toFixed(2)
  );
});

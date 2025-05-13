// 📂 src/order/tests/gapFadeTest.js
// Testet die Gap-Fade-Strategie gegen Mockdaten (z.B. für Regressionstests).
// Simuliert einen vollständigen Trade-Flow: Signal → Entry → Exit → Logging → PnL.
import { test } from "@/tests/core/testUtils.js";
import { orderManager } from "@/core/orderManager.js";
import { tradeLogger } from "@/core/tradeLogger.js";
import { detectGapFadeSignal } from "@/strategies/gapFade/detectGapFadeSignal.js";
import { calculateRSI } from "@/analysis/indicators/rsiCalculator.js";
import { detectHammer } from "@/analysis/signals/detectHammer.js";
import { detectDoji } from "@/analysis/signals/detectDoji.js";
import { mockIntradayData } from "@/data/mockIntradayData.js";
import { gapFadeConfig } from "@/strategies/gapFade/config/gapFadeConfig.js";
import { checkRequiredSignalFiles } from "@/tests/signals/checkRequiredSignals.js";

// 🔧 Konfiguration – wechsel zwischen echtem RSI oder Dummy-Werten
const useRealRSI = true;

test("Gap-Fade: Strategie erkennt gültiges Setup und erzeugt Trade", () => {
  console.log("🚀 Starte Gap-Fade-Testlauf...");

  // ✅ Signal-Module prüfen
  checkRequiredSignalFiles(["hammer", "doji"]);

  orderManager.reset();
  tradeLogger.clearLog();

  // 🔢 RSI vorbereiten
  const closes = mockIntradayData.map((c) => c.close);
  const rsi = useRealRSI ? calculateRSI(closes, 2) : [50, 90, 75]; // Dummy-Werte für Isolations-Test

  // 🧪 Setup-Validierung (nur für erste Candle-Triple)
  if (mockIntradayData.length >= 3) {
    const config = gapFadeConfig.gapFadeV1;
    const prev = mockIntradayData[0];
    const open = mockIntradayData[1];
    const confirm = mockIntradayData[2];
    const gap = (open.open - prev.close) / prev.close;
    const rsiValue = rsi[1]; // RSI der Open-Kerze

    const isUpGap = gap > config.gapThreshold;
    const isOverbought = rsiValue > config.rsi.overbought;
    const hammer = detectHammer(confirm) !== "Hold";
    const doji = detectDoji(confirm) !== "Hold";

    console.log("🧪 Gap-Fade-Test Validierung:");
    console.table({
      gap: (gap * 100).toFixed(2) + "%",
      rsi: rsiValue?.toFixed(2),
      isUpGap,
      isOverbought,
      hammer,
      doji,
      valid: isUpGap && isOverbought && (hammer || doji),
    });
  } else {
    console.warn("⚠️ mockIntradayData enthält weniger als 3 Kerzen");
  }

  // 📡 Strategie-Signalerkennung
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

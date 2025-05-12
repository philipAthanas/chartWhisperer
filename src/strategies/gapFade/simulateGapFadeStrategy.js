// /strategies/test-strategies/simulateGapFadeStrategy.js
// Führt eine simulierte Ausführung der Gap-Fade-Strategie durch
// Basierend auf Entry/Exit-Logik von detectGapFadeSignal.js

import { orderManager } from "@/order/orderManager.js";
import { tradeLogger } from "@/order/tradeLogger.js";
import { detectGapFadeSignal } from "../gapFade/detectGapFadeSignal.js";
import { calculateRSI } from "@/utils/indicators/rsiCalculator.js";

/**
 * Simuliert eine Gap-Fade-Strategie für einen gegebenen Candle-Satz
 * @param {Array} candles - Intraday-Candles
 * @param {string} dateStr - z.B. "2025-05-07"
 */
export function simulateGapFadeStrategy(candles, dateStr) {
  console.log("🚀 Starte Gap-Fade-Strategie-Simulation...");
  console.log(`📅 Analysezeitraum: ${dateStr}`);
  orderManager.reset();
  tradeLogger.clearLog();

  const closes = candles.map((c) => c.close);
  const rsi = calculateRSI(closes, 2); // RSI(2) für Gap-Fade
  console.log("📉 Closes:", closes);
  console.log("📈 Berechneter RSI:", rsi);
  const signals = detectGapFadeSignal(candles, rsi);
  console.log("🧪 Candles:", candles.slice(0, 3));
  console.log("🧪 RSI-Werte:", rsi.slice(0, 3));
  if (signals.length === 0) {
    console.log("ℹ️ Kein Gap-Fade-Signal erkannt.");
    return;
  }

  const signal = signals[0];
  console.log("📦 Eingehende Candles:", candles);

  const trade = orderManager.openTrade({
    symbol: "SPY",
    type: signal.type,
    entryPrice: signal.entryPrice,
    stopLossPrice: signal.stopLoss,
    quantity: 1, // RiskManager kann später dynamisieren
    time: signal.time,
    source: signal.strategyId,
  });

  const exitPrice = signal.type === "buy" ? signal.target : signal.target;

  const exitTime = "2025-05-07T10:00:00"; // Platzhalter für Exit-Zeit

  orderManager.closeTrade(trade, exitPrice, exitTime);

  // 📌 Metadaten anhängen
  trade.reason = signal.reason;
  trade.date = dateStr; // 📅 jetzt mit Datum im Log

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

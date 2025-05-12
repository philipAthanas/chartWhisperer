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
  console.log("📉 Closes:", closes);

  const useDummyRSI = true;

  const rsi = useDummyRSI
    ? [null, 90, 88] // ✳️ Feste Testwerte für sicheren Signal-Trigger
    : calculateRSI(closes, 2); // 🔁 Optional: echter RSI(2) für Gap-Fade

  if (!useDummyRSI && closes.length < 3) {
    console.warn("⚠️ Zu wenige Candles für RSI-Berechnung:", closes);
    return;
  }

  console.log("📈 Verwendeter RSI: ", rsi);

  if (closes.length < 3) {
    console.warn("⚠️ Zu wenige Candles für RSI-Berechnung:", closes);
    // return;
  }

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

  const exitPrice = signal.target;
  const exitTime = `${dateStr}T10:00:00`;

  orderManager.closeTrade(trade, exitPrice, exitTime);

  trade.reason = signal.reason;
  trade.date = dateStr;

  tradeLogger.logTrade(trade);

  console.log("✅ Gap-Fade Trade abgeschlossen:");
  console.table({
    Entry: trade.entryPrice,
    Stop: trade.stopLossPrice,
    Target: signal.target,
    Outcome: trade.pnl.toFixed(2),
    ...signal.reason,
  });

  const allTrades = tradeLogger.getLoggedTrades();
  console.log("📦 Geloggte Trades:", allTrades);

  if (allTrades.length === 0) {
    console.warn("❌ Trade wurde NICHT geloggt – Ursache prüfen");
  } else {
    console.log("✅ Trade erfolgreich geloggt:", allTrades[0]);
  }
}

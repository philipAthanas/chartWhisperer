// /strategies/test-strategies/simulateGapFadeStrategy.js
// Führt eine simulierte Ausführung der Gap-Fade-Strategie durch
// Basierend auf Entry/Exit-Logik von detectGapFadeSignal.js

import { orderManager } from "@/order/orderManager.js";
import { tradeLogger } from "@/order/tradeLogger.js";
import { detectGapFadeSignal } from "../gapFade/detectGapFadeSignal.js";
import { calculateRSI } from "@/utils/indicators/rsiCalculator.js";

import dayjs from "dayjs";

/**
 * Simuliert eine Gap-Fade-Strategie für einen gegebenen Candle-Satz
 * @param {Array} candles - Intraday-Candles
 * @param {string} dateStr - z.B. "2025-05-07"
 */

export const simulateGapFadeStrategy = {
  config: {
    symbol: "SPY",
    interval: "15min",
    start: "2025-05-06",
    end: "2025-05-10",
  },

  run: (candles, dateStr) => {
    console.log("🚀 Starte Gap-Fade-Strategie-Simulation...");
    console.log(`📅 Analysezeitraum: ${dateStr}`);
    // Logging der Signal-Erkennung erfolgt innerhalb von detectGapFadeSignal.js
    orderManager.reset();

    const closes = candles.map((c) => c.close);
    console.log("📉 Closes:", closes);

    const useDummyRSI = true;
    const rsi = useDummyRSI ? [null, 90, 88] : calculateRSI(closes, 2);

    console.log("📈 Verwendeter RSI: ", rsi);

    if (!useDummyRSI && closes.length < 3) {
      console.warn("⚠️ Zu wenige Candles für RSI-Berechnung:", closes);
      return;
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
      quantity: 1,
      time: signal.time,
      date: dateStr,
      source: signal.strategyId,
    });

    const exitPrice = signal.target;
    const exitTime = dayjs(dateStr).hour(22).minute(0).second(0).toISOString();

    orderManager.closeTrade(trade, exitPrice, exitTime);

    trade.reason = signal.reason;
    trade.date = dateStr;
    trade.sources = ["gapfade"];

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
  },
};

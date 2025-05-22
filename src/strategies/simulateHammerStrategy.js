// 📂 /src/strategies/simulateHammerStrategy.js
// Simuliert die Anwendung der Hammer-Strategie auf Candle-Daten
// Erkennt Hammer-Signale, berechnet Entry, SL und loggt Ergebnisse

import { analyzeCandles } from "@/analysis/analyzeCandles.js";
import { orderManager } from "../core/orderManager.js";
import { tradeLogger } from "../core/tradeLogger.js";
import { forceCloseOpenTrades } from "@/utils/forceCloseOpenTrades.js";

export function simulateHammerStrategy({ symbol, candles, config = {}, date }) {
  // 🔧 Konfigurierbare Parameter mit Fallback auf Default-Werte
  const {
    stopLossPercent = 0.02,
    takeProfitPercent = 0.04,
    maxHoldBars = 8,
  } = config;

  const activeSignals = ["hammer"];
  const analyzed = analyzeCandles(candles, activeSignals);

  if (!Array.isArray(analyzed)) {
    console.error(
      "❌ FEHLER: analyzeCandles hat kein Array geliefert!",
      analyzed
    );
    return { analyzed: [], trades: [] };
  }

  orderManager.reset();
  tradeLogger.clearLog();

  let tradeOpened = false;

  for (let i = 0; i < analyzed.length; i++) {
    const candle = analyzed[i];

    if (["Buy", "Sell"].includes(candle.signal)) {
      const isBuy = candle.signal === "Buy";
      const entry = candle.close;
      const stop = isBuy
        ? entry * (1 - stopLossPercent)
        : entry * (1 + stopLossPercent);
      const take = isBuy
        ? entry * (1 + takeProfitPercent)
        : entry * (1 - takeProfitPercent);

      const trade = orderManager.openTrade({
        symbol: candle.symbol ?? symbol ?? "TEST",
        type: isBuy ? "buy" : "sell",
        entryPrice: entry,
        quantity: 1,
        time: candle.time,
        stopLossPrice: stop,
        takeProfitPrice: take,
        source: "Hammer",
      });

      tradeLogger.logTrade(trade);
      tradeOpened = true;
    }

    // Trade-Verwaltung
    for (const trade of orderManager.getOpenTrades()) {
      const isBuy = trade.type === "buy";
      const sl = trade.stopLossPrice;
      const tp = trade.takeProfitPrice;

      const hitStop = isBuy ? candle.low <= sl : candle.high >= sl;
      const hitTake = isBuy ? candle.high >= tp : candle.low <= tp;

      const barHeld = i - analyzed.findIndex((c) => c.time === trade.time);

      if (hitStop) {
        const pnl = orderManager.closeTrade(trade, sl, candle.time);
        trade.pnl = pnl;
        tradeLogger.logTrade(trade);
      } else if (hitTake) {
        const pnl = orderManager.closeTrade(trade, tp, candle.time);
        trade.pnl = pnl;
        tradeLogger.logTrade(trade);
      } else if (barHeld >= maxHoldBars) {
        const pnl = orderManager.closeTrade(trade, candle.close, candle.time);
        trade.pnl = pnl;
        tradeLogger.logTrade(trade);
      }
    }
  }

  // 📉 Kein Trade gefunden – loggen
  if (!tradeOpened) {
    const validDate =
      typeof date === "string" && date.includes("-") ? date : "1970-01-01";
    tradeLogger.logTrade({
      timestamp: new Date(validDate + "T00:00:00").toISOString(),
      symbol: symbol || "TEST",
      type: "none",
      status: "no-trade",
      date: validDate,
      reason: "Kein gültiges Muster erkannt",
      source: "Hammer",
    });
  }

  // 🧹 Offene Positionen am Ende schließen
  forceCloseOpenTrades(orderManager.getOpenTrades(), analyzed);

  return {
    analyzed,
    trades: tradeLogger.getLoggedTrades(),
  };
}

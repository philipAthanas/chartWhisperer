// 📂 /src/strategies/simulateHammerStrategy.js
// Simuliert die Anwendung der Hammer-Strategie auf Candle-Daten
// Erkennt Hammer-Signale, berechnet Entry, SL und loggt Ergebnisse

import { analyzeCandles } from "@/analysis/analyzeCandles.js";
import { orderManager } from "../../core/orderManager.js";
import { tradeLogger } from "../../core/tradeLogger.js";
import { forceCloseOpenTrades } from "@/utils/forceCloseOpenTrades";

const STRATEGY_SETTINGS = {
  stopLossPercent: 0.02, // 2% SL
  takeProfitPercent: 0.04, // 4% TP
  maxHoldBars: 8, // max. 8 Kerzen halten
  activeSignals: ["hammer"], // aktive Strategie(n)
};
export function simulateHammerStrategy(rawCandles, dateStr) {
  const analyzed = analyzeCandles(rawCandles, STRATEGY_SETTINGS.activeSignals);

  if (!Array.isArray(analyzed)) {
    console.error(
      "❌ FEHLER: analyzeCandles hat kein Array geliefert!",
      analyzed
    );
    return { analyzed: [], trades: [] };
  }

  orderManager.reset();

  let tradeOpened = false;

  for (let i = 0; i < analyzed.length; i++) {
    const candle = analyzed[i];

    if (candle.signal === "Buy") {
      const entry = candle.close;
      const stop = entry * (1 - STRATEGY_SETTINGS.stopLossPercent);
      const take = entry * (1 + STRATEGY_SETTINGS.takeProfitPercent);

      const trade = orderManager.openTrade({
        symbol: candle.symbol ?? "TEST",
        type: "buy",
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

    for (const trade of orderManager.getOpenTrades()) {
      const isBuy = trade.type === "buy";
      const sl = trade.stopLossPrice;
      const tp = trade.takeProfitPrice;

      const hitStop = isBuy && candle.low <= sl;
      const hitTake = isBuy && candle.high >= tp;

      const barHeld = i - analyzed.findIndex((c) => c.time === trade.time);

      if (hitStop) {
        const pnl = orderManager.closeTrade(trade, sl, candle.time);
        trade.pnl = pnl;
        tradeLogger.logTrade(trade);
      } else if (hitTake) {
        const pnl = orderManager.closeTrade(trade, tp, candle.time);
        trade.pnl = pnl;
        tradeLogger.logTrade(trade);
      } else if (barHeld >= STRATEGY_SETTINGS.maxHoldBars) {
        const pnl = orderManager.closeTrade(trade, candle.close, candle.time);
        trade.pnl = pnl;
        tradeLogger.logTrade(trade);
      }
    }
  }

  if (!tradeOpened) {
    tradeLogger.logTrade({
      timestamp: new Date(dateStr + "T00:00:00").toISOString(),
      symbol: "SPY",
      type: "none",
      status: "no-trade",
      date: dateStr,
      reason: "Kein gültiges Muster erkannt",
      source: "Hammer",
    });
  }

  forceCloseOpenTrades(orderManager.getOpenTrades(), analyzed);

  const trades = tradeLogger.getLoggedTrades();

  return { analyzed, trades };
}

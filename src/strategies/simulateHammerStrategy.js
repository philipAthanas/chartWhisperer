// 📂 /src/strategies/simulateHammerStrategy.js

import { analyzeCandles } from "@/features/analyzeCandles.js";
import { orderManager } from "../order/orderManager.js";
import { tradeLogger } from "../order/tradeLogger.js";

const STRATEGY_SETTINGS = {
  stopLossPercent: 0.02, // 2% SL
  takeProfitPercent: 0.04, // 4% TP
  maxHoldBars: 8, // max. 8 Kerzen halten
  activeSignals: ["hammer"], // aktive Strategie(n)
};

export function simulateHammerStrategy(rawCandles) {
  const analyzed = analyzeCandles(rawCandles, STRATEGY_SETTINGS.activeSignals);

  orderManager.reset();
  tradeLogger.clearLog();

  for (let i = 0; i < analyzed.length; i++) {
    const candle = analyzed[i];

    // 📥 Einstieg bei Signal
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
      console.log(
        `🛒 Buy @ ${entry.toFixed(2)} – ${new Date(
          candle.time
        ).toLocaleTimeString()}`
      );
    }

    // ⏱️ Trade-Verwaltung: SL, TP, Max-Haltezeit
    for (const trade of orderManager.getOpenTrades()) {
      const isBuy = trade.type === "buy";
      const sl = trade.stopLossPrice;
      const tp = trade.takeProfitPrice;

      const hitStop = isBuy && candle.low <= sl;
      const hitTake = isBuy && candle.high >= tp;

      const barHeld = i - analyzed.findIndex((c) => c.time === trade.time);

      if (hitStop) {
        const pnl = orderManager.closeTrade(trade, sl, candle.time);
        tradeLogger.logTrade(trade);
        console.log(
          `⛔️ StopLoss bei ${sl.toFixed(2)} – PnL: ${pnl.toFixed(2)}`
        );
      } else if (hitTake) {
        const pnl = orderManager.closeTrade(trade, tp, candle.time);
        tradeLogger.logTrade(trade);
        console.log(
          `✅ TakeProfit bei ${tp.toFixed(2)} – PnL: ${pnl.toFixed(2)}`
        );
      } else if (barHeld >= STRATEGY_SETTINGS.maxHoldBars) {
        const pnl = orderManager.closeTrade(trade, candle.close, candle.time);
        tradeLogger.logTrade(trade);
        console.log(
          `⌛️ Max Haltezeit – Close @ ${candle.close.toFixed(
            2
          )} – PnL: ${pnl.toFixed(2)}`
        );
      }
    }
  }

  return { analyzed }; // für spätere Auswertung (Chart, Debug etc.)
}

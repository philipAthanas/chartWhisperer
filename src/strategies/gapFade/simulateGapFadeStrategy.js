// /strategies/test-strategies/simulateGapFadeStrategy.js
// Führt eine simulierte Ausführung der Gap-Fade-Strategie durch
// Basierend auf Entry/Exit-Logik von detectGapFadeSignal.js
import { orderManager } from "@/core/orderManager.js";
import { tradeLogger } from "@/core/tradeLogger.js";
import { detectGapFadeSignal } from "@/strategies/gapFade/detectGapFadeSignal.js";
import { calculateRSI } from "@/analysis/indicators/rsiCalculator.js";
import { createSyntheticPreviousClose } from "@/strategies/gapFade/utils/generateSyntheticCandle.js";
import { activeConfig } from "@/config/technicalAnalysisConfig.js";
import dayjs from "dayjs";

export const simulateGapFadeStrategy = {
  config: {
    symbol: "SPY",
    interval: "15min",
    start: "2025-05-06",
    end: "2025-05-10",
  },

  run: (allCandles, dateStr) => {
    console.log("🚀 Starte Gap-Fade-Strategie-Simulation...");
    console.log(`📅 Analysezeitraum: ${dateStr}`);
    orderManager.reset();

    const targetDate = dayjs(dateStr).format("YYYY-MM-DD");
    const previousDate = dayjs(dateStr).subtract(1, "day").format("YYYY-MM-DD");

    const todayCandles = allCandles.filter(
      (c) => dayjs(c.time).format("YYYY-MM-DD") === targetDate
    );

    const prevDayCandles = allCandles.filter(
      (c) => dayjs(c.time).format("YYYY-MM-DD") === previousDate
    );

    let enrichedCandles = [...todayCandles];

    if (prevDayCandles.length > 0) {
      const lastPrevCandle = prevDayCandles.at(-1);
      const synthetic = createSyntheticPreviousClose(lastPrevCandle);

      if (synthetic) {
        const exists = todayCandles.some((c) => c.time === synthetic.time);
        if (!exists) {
          enrichedCandles = [synthetic, ...todayCandles];
        }
      }
    }

    if (enrichedCandles.length < 3) {
      console.warn("⚠️ Nicht genug Candles für Gap-Fade-Erkennung");
      return;
    }

    const closes = enrichedCandles.map((c) => c.close);
    console.log("📉 Closes:", closes);

    const rsiPeriod = activeConfig.rsi?.period ?? 5;
    const rsi = calculateRSI(closes, rsiPeriod);
    console.log("📈 Verwendeter RSI: ", rsi);

    const signals = detectGapFadeSignal(enrichedCandles, rsi);

    console.log("🧪 Candles:", enrichedCandles.slice(0, 3));
    console.log("🧪 RSI-Werte:", rsi.slice(0, 3));

    if (signals.length === 0) {
      console.log("ℹ️ Kein Gap-Fade-Signal erkannt.");
      return;
    }

    const signal = signals[0];
    console.log("📦 Eingehende Candles:", enrichedCandles);

    const trade = orderManager.openTrade({
      symbol: simulateGapFadeStrategy.config.symbol,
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

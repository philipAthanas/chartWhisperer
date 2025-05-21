// /strategies/test-strategies/simulateGapFadeStrategy.js
// Führt eine simulierte Ausführung der Gap-Fade-Strategie durch
// Basierend auf Entry/Exit-Logik von detectGapFadeSignal.js

import { orderManager } from "../../core/orderManager.js";
import { tradeLogger } from "../../core/tradeLogger.js";
import { detectGapFadeSignal } from "./detectGapFadeSignal.js";
import { calculateRSI } from "../../analysis/indicators/rsiCalculator.js";
import { createSyntheticPreviousClose } from "./utils/generateSyntheticCandle.js";
import dayjs from "dayjs";

export const config = {
  rsiPeriod: 5,
};

export const meta = {
  id: "gapfade",
  label: "Gap-Fade Strategie",
  description: "Erkennt Eröffnungsgaps und handelt Reversion.",
};

// eslint-disable-next-line no-unused-vars
export function getChartVisuals(analyzed = []) {
  return []; // ⏳ kommt später
}

export async function simulateGapFadeStrategy({ symbol, candles, config }) {
  orderManager.reset();
  tradeLogger.clearLog();

  // eslint-disable-next-line no-unused-vars
  const enriched = [...candles];

  // Erweitere mit vorheriger Candle, falls nötig
  const dates = [
    ...new Set(candles.map((c) => dayjs(c.time).format("YYYY-MM-DD"))),
  ];
  const dateStr = dates.at(-1);
  const previousDate = dayjs(dateStr).subtract(1, "day").format("YYYY-MM-DD");

  const todayCandles = candles.filter(
    (c) => dayjs(c.time).format("YYYY-MM-DD") === dateStr
  );
  const prevDayCandles = candles.filter(
    (c) => dayjs(c.time).format("YYYY-MM-DD") === previousDate
  );

  let enrichedCandles = [...todayCandles];

  if (prevDayCandles.length > 0) {
    const lastPrevCandle = prevDayCandles.at(-1);
    const synthetic = createSyntheticPreviousClose(lastPrevCandle);
    if (synthetic && !todayCandles.some((c) => c.time === synthetic.time)) {
      enrichedCandles = [synthetic, ...todayCandles];
    }
  }

  const closes = enrichedCandles.map((c) => c.close);
  const rsi = calculateRSI(closes, config.rsiPeriod ?? 5);

  const signals = detectGapFadeSignal(enrichedCandles, rsi);

  if (!signals?.length) {
    return { trades: [], analyzed: enrichedCandles, signals: [] };
  }

  const signal = signals[0];

  const trade = orderManager.openTrade({
    symbol,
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
  trade.sources = ["gapfade"];
  tradeLogger.logTrade(trade);

  return {
    trades: tradeLogger.getLoggedTrades(),
    analyzed: enrichedCandles,
    signals: signals,
  };
}

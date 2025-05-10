// Führt einen Backtest für die Hammer-Strategie durch – verwendet historische Candles
// Liefert Entry-/Exit-Logik, StopLoss-Berechnung und Trade-Ergebnisse

import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import weekday from "dayjs/plugin/weekday";

import { fetchIntradayData } from "@/api/fetchIntradayData.js";
import { simulateHammerStrategy } from "./simulateHammerStrategy.js";
import { tradeLogger } from "@/order/tradeLogger.js";

dayjs.extend(isBetween);
dayjs.extend(weekday);

export async function runHammerBacktest(startStr, endStr) {
  const results = [];
  const start = dayjs(startStr);
  const end = dayjs(endStr);

  let current = start;

  while (current.isBefore(end) || current.isSame(end, "day")) {
    const dayOfWeek = current.day(); // 0 = So, 6 = Sa
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const dateISO = current.format("YYYY-MM-DD");
      console.log(`📆 Backtest für ${dateISO}`);

      const res = await fetchIntradayData("SPY", "15min", dateISO);
      if (res.success && Array.isArray(res.data)) {
        simulateHammerStrategy(res.data);
        results.push({ date: dateISO, trades: tradeLogger.getLoggedTrades() });
      } else {
        console.warn(`⚠️ Keine Daten für ${dateISO}`);
      }
    }

    current = current.add(1, "day");
  }

  return results;
}

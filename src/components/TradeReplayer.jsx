import React, { useEffect, useState } from "react";
import { fetchIntradayData } from "@/api/fetchIntradayData.js";
import { simulateHammerStrategy } from "@/strategies/simulateHammerStrategy.js";
import PerformanceSummary from "@/components/PerformanceSummary.jsx";
import BasicChart from "@/components/BasicChart.jsx";

import { tradeLogger } from "@/order/tradeLogger.js";
import {
  calculatePerformance,
  calculateMonthlyAverages,
  groupTradesByWeek,
  calculateDailySummary,
} from "@/order/performanceReport.js";

import dayjs from "dayjs";
import weekday from "dayjs/plugin/weekday.js";
dayjs.extend(weekday);

export default function TradeReplayer() {
  const [done, setDone] = useState(false);
  const [currentDate, setCurrentDate] = useState(null); // 📅 Für Chartanzeige
  const [dailySummary, setDailySummary] = useState([]);
  const [weeklySummary, setWeeklySummary] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [overallStats, setOverallStats] = useState(null);

  useEffect(() => {
    const runTest = async () => {
      console.log("🚀 Testlauf gestartet...");
      tradeLogger.clearLog(); // 🔄 Log vor Testlauf leeren

      // 📅 Testzeitraum: 21.04. – 25.04.2025
      const start = dayjs("2025-04-28");
      const end = dayjs("2025-05-05");

      for (let d = start; d.isBefore(end.add(1, "day")); d = d.add(1, "day")) {
        if ([6, 0].includes(d.day())) continue; // ⛔ Wochenenden überspringen

        const dateStr = d.format("YYYY-MM-DD");
        console.log(`📆 Teste ${dateStr}...`);

        const res = await fetchIntradayData("SPY", "15min", dateStr);
        if (!res.success || !Array.isArray(res.data)) {
          console.warn(`⚠️ Keine Daten für ${dateStr}`);
          continue;
        }

        setCurrentDate(dateStr); // ⏱️ Anzeige in Chart
        simulateHammerStrategy(res.data, dateStr);
      }

      // 📊 Performance-Auswertung nach Testlauf
      const allTrades = tradeLogger.getLoggedTrades();
      const stats = calculatePerformance(allTrades);
      const daily = calculateDailySummary(allTrades);
      const weekly = groupTradesByWeek(allTrades);
      const monthly = calculateMonthlyAverages(allTrades);

      setOverallStats(stats);
      setDailySummary(daily);
      setWeeklySummary(weekly);
      setMonthlySummary(monthly);
      setDone(true);
    };

    runTest();
  }, []);

  return (
    <div style={{ padding: "1rem" }}>
      <h3>📅 Replay Testlauf – Hammer Strategie</h3>
      {done ? (
        <p>✅ Test abgeschlossen. Siehe Konsole oder Auswertung unten.</p>
      ) : (
        <p>⏳ Läuft...</p>
      )}

      {/* 📈 Aktueller Replay-Tag als Chart */}
      {currentDate && overallStats?.closedTrades > 0 && (
        <BasicChart date={currentDate} />
      )}

      {/* 📊 Neue Performance-Summary mit allen Reports */}
      <PerformanceSummary
        overallStats={overallStats}
        dailySummary={dailySummary}
        weeklySummary={weeklySummary}
        monthlySummary={monthlySummary}
      />
    </div>
  );
}

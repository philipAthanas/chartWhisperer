// 📆 TradeReplayer.jsx
// Führt eine mehrtägige, automatisierte Strategie-Simulation aus (aktuell Hammer-Strategie mit mockDaten).
// Verwendet die simulierten Intraday-Daten zur Analyse, loggt Trades & visualisiert Ergebnisse in Dashboard & Chart.
// Dient als MVP für Backtesting-Funktionalität & Strategieauswertung über mehrere Tage.

import React, { useEffect, useState } from "react";
// import { fetchIntradayData } from "@/api/fetchIntradayData.js";
import { mockFetchIntradayData as fetchIntradayData } from "@/api/mockFetchIntradayData.js";

// aktuell verwendete Strategie:
import { simulateGapFadeStrategy } from "@/strategies/gapFade/simulateGapFadeStrategy.js";

import PerformanceDashboard from "@/components/PerformanceDashboard.jsx";
import BasicChart from "@/components/BasicChart.jsx";

import { tradeLogger } from "@/order/tradeLogger.js";
import {
  calculatePerformance,
  calculateMonthlyAverages,
  groupTradesByWeek,
  calculateDailySummary,
} from "@/order/performanceReport.js";

import dayjs from "dayjs";
import weekday from "dayjs/plugin/weekday";
dayjs.extend(weekday);

export default function TradeReplayer() {
  const [done, setDone] = useState(false);
  const [dailySummary, setDailySummary] = useState([]);
  const [weeklySummary, setWeeklySummary] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [overallStats, setOverallStats] = useState(null);
  const [currentChartView, setCurrentChartView] = useState({
    date: null,
    mode: "",
  });

  const handleReset = () => {
    if (confirm("Alle geloggten Trades löschen?")) {
      tradeLogger.clearLog();
      setCurrentChartView({ date: null, mode: "" }); // ✅ Chart zurücksetzen
      // setOverallStats(null);
      setDailySummary([]);
      setWeeklySummary([]);
      setMonthlySummary([]);
      setDone(false); // ⬅ optional: falls du erneut "laufen lassen" willst
      window.location.reload(); // ❗nur wenn du es wirklich brauchst
    }
  };

  const handleViewReset = () => {
    setCurrentChartView({ date: null, mode: "" });
  };

  useEffect(() => {
    const runTest = async () => {
      console.log("🚀 Testlauf gestartet...");
      tradeLogger.clearLog();

      const start = dayjs("2025-05-06");
      const end = dayjs("2025-05-07");

      for (let d = start; d.isBefore(end.add(1, "day")); d = d.add(1, "day")) {
        const isWeekend = d.day() === 0 || d.day() === 6;
        const isFuture = d.isAfter(dayjs(), "day");

        if (isWeekend || isFuture) {
          console.log(
            `⏭️ Überspringe ${d.format("YYYY-MM-DD")} – ${
              isWeekend ? "Wochenende" : "Zukunft"
            }`
          );
          continue;
        }

        const dateStr = d.format("YYYY-MM-DD");
        console.log(`📆 Teste ${dateStr}...`);

        // nur candles für einen Tag:

        // const res = await fetchIntradayData("SPY", "15min", dateStr);
        // if (!res.success || !Array.isArray(res.data) || res.data.length === 0) {
        //   console.warn(`⚠️ Keine oder leere Daten für ${dateStr}`, res);
        //   continue;
        // }
        // simulateGapFadeStrategy(res.data, dateStr);

        // für Tagübergreifende Simualtion

        const symbol = "SPY";
        const interval = "15min";
        const prevDateStr = d.subtract(1, "day").format("YYYY-MM-DD");

        const prevRes = await fetchIntradayData(symbol, interval, prevDateStr);
        const currRes = await fetchIntradayData(symbol, interval, dateStr);

        if (
          !currRes.success ||
          !Array.isArray(currRes.data) ||
          currRes.data.length === 0
        ) {
          console.warn(`⚠️ Keine oder leere Daten für ${dateStr}`, currRes);
          continue;
        }

        const combinedCandles = [
          ...(prevRes.success ? prevRes.data : []),
          ...currRes.data,
        ];

        simulateGapFadeStrategy(combinedCandles, dateStr);
      }

      const allTrades = tradeLogger.getLoggedTrades();
      const stats = calculatePerformance(allTrades);
      const daily = calculateDailySummary(allTrades);
      const weekly = groupTradesByWeek(allTrades);
      const monthly = calculateMonthlyAverages(allTrades);

      setOverallStats(stats);
      setDailySummary(daily);
      setWeeklySummary(weekly);
      setMonthlySummary(monthly);

      // ❌ Kein automatischer Chart-Start
      setDone(true);
    };

    runTest();
  }, []);

  return (
    <div style={{ padding: "1rem" }}>
      <h3>📅 Replay Testlauf – Gap-Fade Strategie</h3>
      {done ? (
        <p>✅ Test abgeschlossen. Siehe Konsole oder Auswertung unten.</p>
      ) : (
        <p>⏳ Läuft...</p>
      )}

      {/* 📈 Chartanzeige – nur bei expliziter Auswahl */}
      {done && currentChartView.date && currentChartView.mode === "day" && (
        <BasicChart
          date={currentChartView.date}
          includePreviousDay={true} // 🆕
          viewMode={currentChartView.mode}
        />
      )}
      <PerformanceDashboard
        overallStats={overallStats}
        dailySummary={dailySummary}
        weeklySummary={weeklySummary}
        monthlySummary={monthlySummary}
        onSelectDate={({ date, viewMode }) => {
          setCurrentChartView({ date, mode: viewMode ?? "day" });
        }}
        onResetView={handleViewReset}
        onResetLog={handleReset}
      />
    </div>
  );
}

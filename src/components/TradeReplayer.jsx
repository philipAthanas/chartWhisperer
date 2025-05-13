// 📆 TradeReplayer.jsx
// Führt eine mehrtägige, automatisierte Strategie-Simulation aus (aktuell Hammer-Strategie mit mockDaten).
// Verwendet die simulierten Intraday-Daten zur Analyse, loggt Trades & visualisiert Ergebnisse in Dashboard & Chart.
// Dient als MVP für Backtesting-Funktionalität & Strategieauswertung über mehrere Tage.

import React, { useEffect, useState } from "react";
// import { fetchIntradayData } from "@/api/fetchIntradayData.js";
import { mockFetchIntradayData as fetchIntradayData } from "@/api/mockFetchIntradayData.js";
import { simulateGapFadeStrategy } from "@/strategies/gapFade/simulateGapFadeStrategy.js";

import PerformanceDashboard from "@/components/PerformanceDashboard.jsx";
import BasicChart from "@/components/BasicChart.jsx";

import { tradeLogger } from "@/core/tradeLogger.js";
import {
  calculatePerformance,
  calculateMonthlyAverages,
  groupTradesByWeek,
  calculateDailySummary,
} from "@/core/performanceReport.js";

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
  const [testedDates, setTestedDates] = useState([]);

  const handleReset = () => {
    if (confirm("Alle geloggten Trades löschen?")) {
      tradeLogger.clearLog();
      setCurrentChartView({ date: null, mode: "" });
      setDailySummary([]);
      setWeeklySummary([]);
      setMonthlySummary([]);
      setDone(false);
      window.location.reload();
    }
  };

  const handleViewReset = () => {
    setCurrentChartView({ date: null, mode: "" });
  };

  useEffect(() => {
    const runTest = async () => {
      console.log("🚀 Testlauf gestartet...");
      tradeLogger.clearLog();

      // ✅ Strategie-Konfiguration holen
      const { symbol, interval, start, end } = simulateGapFadeStrategy.config;
      const startDate = dayjs(start);
      const endDate = dayjs(end);
      const tested = [];

      for (
        let d = startDate;
        d.isBefore(endDate.add(1, "day"));
        d = d.add(1, "day")
      ) {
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
        tested.push(dateStr);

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

        simulateGapFadeStrategy.run(combinedCandles, dateStr);
      }

      setTestedDates(tested);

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
      setCurrentChartView({ date: "2025-05-06", mode: "day" });
      // setCurrentChartView({ date: tested[tested.length - 1], mode: "day" }); // letzte getestete anzeigen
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

      {done && currentChartView.date && (
        <BasicChart
          date={currentChartView.date}
          includePreviousDay={true}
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
        testedDates={testedDates}
      />
    </div>
  );
}

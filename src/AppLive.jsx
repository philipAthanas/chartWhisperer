import "./App.css";
import Header from "./components/Header";
import BasicChart from "./components/BasicChart.jsx";
import PerformanceDashboard from "./components/PerformanceDashboard.jsx";

import { useEffect, useState } from "react";
import { tradeLogger } from "./core/tradeLogger.js";
import { calculatePerformance } from "./core/performanceReport.js";
import { getLastAvailableDate } from "./utils/getLastAvailableDate.js";

// ✅ Zentrale Strategie-Funktionen
import { simulateStrategy } from "@/strategies/simulateStrategy";
import {
  getVisualsForStrategy,
  getStrategyById,
  getActiveStrategies,
} from "@/strategies/index.js";

export default function AppLive() {
  const [date, setDate] = useState(null);
  const [viewMode, setViewMode] = useState("day");
  const [testedDates, setTestedDates] = useState([]);
  const [stats, setStats] = useState(null);
  const [analyzedCandles, setAnalyzedCandles] = useState([]);
  const [executedTrades, setExecutedTrades] = useState([]);
  const [strategyVisuals, setStrategyVisuals] = useState(null); // ✅ umbenannt, nicht mehr „gapFadeVisuals“

  useEffect(() => {
    const init = async () => {
      const strategyId = getActiveStrategies()[0]; // ✅ Vorher deklarieren
      const strategy = getStrategyById(strategyId);
      const testData = strategy?.testData;
      const symbol = "TEST";

      if (!testData || !Array.isArray(testData)) {
        console.warn("⚠️ Keine gültigen Testdaten gefunden.");
        return;
      }

      const fallbackDate = getLastAvailableDate(testData);
      if (!fallbackDate) {
        console.error("⚠️ Kein gültiges Datum im Testdatensatz.");
        return;
      }

      const todayCandles = testData.filter((c) =>
        c.time.startsWith(fallbackDate)
      );

      // ✅ Visuals vorbereiten
      const visuals = getVisualsForStrategy(strategyId, todayCandles);
      setStrategyVisuals(visuals);

      tradeLogger.clearLog();

      // ✅ Logging der übergebenen Parameter
      console.log("📦 Daten an simulateStrategy:", {
        strategyId,
        date: fallbackDate,
        candles: testData.length,
      });

      // ✅ Strategie ausführen
      const { trades, analyzed } = await simulateStrategy(
        strategyId,
        symbol,
        testData
      );

      console.log("📊 Simulation Ergebnis:", { analyzed, trades });

      setAnalyzedCandles(analyzed);
      setExecutedTrades(trades);

      const allTradeDates = Array.from(
        new Set(trades.map((t) => t.timestamp?.split("T")[0]))
      );
      setTestedDates(allTradeDates.sort());
      setDate(fallbackDate);

      // ✅ Performance berechnen
      const perfStats = calculatePerformance(trades);
      setStats(perfStats);
    };

    init();
  }, []);

  const handleDateSelect = ({ date, viewMode }) => {
    setDate(date);
    setViewMode(viewMode || "day");
  };

  const handleResetLog = () => {
    tradeLogger.clearLog();
    setStats(null);
    setTestedDates([]);
    setDate(null);
    window.location.reload();
  };

  return (
    <main className="container">
      <Header />

      <div className="chart-section">
        {date && (
          <BasicChart
            date={date}
            viewMode={viewMode}
            symbol="SIGNALTEST"
            includePreviousDay={false}
            onLoad={setAnalyzedCandles}
            visuals={strategyVisuals}
            injectedCandles={analyzedCandles} // ✅ angepasst
          />
        )}
      </div>

      <div className="performance-section">
        <PerformanceDashboard
          overallStats={stats}
          onSelectDate={handleDateSelect}
          onResetView={() => setViewMode("day")}
          onResetLog={handleResetLog}
          testedDates={testedDates}
          analyzedCandles={analyzedCandles}
          executedTrades={executedTrades}
        />
      </div>
    </main>
  );
}

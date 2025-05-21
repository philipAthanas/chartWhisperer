import "./App.css";
import Header from "./components/Header";
import BasicChart from "./components/BasicChart.jsx";
import PerformanceDashboard from "./components/PerformanceDashboard.jsx";

import { useEffect, useState } from "react";
// import { mockFetchIntradayData } from "./api/mockFetchIntradayData.js";
import { mockSignalTestData } from "./data/mockSignalTestData.js";
import { getLastAvailableDate } from "./utils/getLastAvailableDate.js";
import { tradeLogger } from "./core/tradeLogger.js";
import { calculatePerformance } from "./core/performanceReport.js";
import { simulateHammerStrategy } from "./tests/signals/simulateHammerStrategy.js";

import { getVisualsForStrategy } from "@/strategies/visualStrategyManager";

export default function AppLive() {
  const [date, setDate] = useState(null);
  const [viewMode, setViewMode] = useState("day");
  const [testedDates, setTestedDates] = useState([]);
  const [stats, setStats] = useState(null);
  const [analyzedCandles, setAnalyzedCandles] = useState([]);
  const [executedTrades, setExecutedTrades] = useState([]);
  const [gapFadeVisuals, setGapFadeVisuals] = useState(null);

  useEffect(() => {
    const init = async () => {
      const fallbackDate = getLastAvailableDate(mockSignalTestData);
      if (!fallbackDate) {
        console.error("⚠️ Kein gültiges Datum im Testdatensatz.");
        return;
      }

      const finalRes = { success: true, data: mockSignalTestData };

      if (!finalRes.success || !finalRes.data?.length) {
        console.warn("⚠️ Keine Candles gefunden.");
        return;
      }

      const todayCandles = finalRes.data.filter((c) =>
        c.time.startsWith(fallbackDate)
      );

      // Visuals für Gap-Fade generieren
      const visuals = getVisualsForStrategy("gapfade", todayCandles);
      setGapFadeVisuals(visuals);

      // Nur Strategien, die getestet werden sollen – kein gapfade!
      const activeStrategies = [
        "hammer",
        "hammerplusrsi",
        "shootingstar",
        "doji",
        "smacrosswithrsi",
      ];

      tradeLogger.clearLog();

      const { trades, analyzed } = simulateHammerStrategy(
        finalRes.data,
        fallbackDate,
        activeStrategies
      );
      setAnalyzedCandles(analyzed); // Nur für Chart!
      setExecutedTrades(trades); //

      console.log("✅ analyze + trades Ergebnis", { analyzed, trades });

      const allTradeDates = Array.from(
        new Set(trades.map((t) => t.timestamp?.split("T")[0]))
      );
      setTestedDates(allTradeDates.sort());

      setDate(fallbackDate);

      calculatePerformance(tradeLogger.getLoggedTrades());
      setStats(calculatePerformance(trades));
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
            visuals={gapFadeVisuals}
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

import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  TimeScale,
} from "chart.js";
import "chartjs-adapter-date-fns";

// import { fetchIntradayData } from "@/api/fetchIntradayData.js";
import { mockFetchIntradayData as fetchIntradayData } from "@/api/mockFetchIntradayData";
import { analyzeCandles } from "@/features/analyzeCandles.js";
import { createCourseDotsDataset } from "@/features/createCourseDotsDataset.js";
import { createSignalDataset } from "@/features/createSignalDataset.js";
import { createMovingAverageDataset } from "@/utils/indicators/movingAverageCalculator.js";
import { createChartOptions } from "@/features/createChartOptions.js";
import { activeConfig } from "@/config/technicalAnalysisConfig.js";
import { createGapFadeDataset } from "@/features/createGapFadeDataset.js";

import LoadingOrError from "./LoadingOrError.jsx";
import { createSmaCrossDebugDataset } from "@/features/createSmaCrossDebugDataset.js";
import { createStopLossDataset } from "@/features/createStopLossDataset.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  TimeScale
);

import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import weekday from "dayjs/plugin/weekday";
import localizedFormat from "dayjs/plugin/localizedFormat";
import "dayjs/locale/de";

dayjs.extend(isoWeek);
dayjs.extend(weekday);
dayjs.extend(localizedFormat);
dayjs.locale("de");

export default function BasicChart({
  date,
  viewMode = "day",
  onSelect,
  onLoad,
  includePreviousDay = false,
}) {
  const [candles, setCandles] = useState([]);
  const [analyzedCandles, setAnalyzedCandles] = useState([]);
  // const [selectedCandle, setSelectedCandle] = useState(null); für spätere manuelle Nutzung lassen
  const [symbol, setSymbol] = useState("SPY");
  const [interval, setInterval] = useState("15min");
  const [activeVisualStrategy, setActiveVisualStrategy] = useState("");
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [isLoading, setIsLoading] = useState(false);

  const updateChartData = (reAnalyzedCandles) => {
    setChartData({
      labels: reAnalyzedCandles.map((c) => c.time),
      datasets: [
        createCourseDotsDataset(reAnalyzedCandles, symbol, interval),
        createSignalDataset(reAnalyzedCandles, [activeVisualStrategy]),
        createSmaCrossDebugDataset(reAnalyzedCandles),
        createStopLossDataset(reAnalyzedCandles),
        ...activeConfig.movingAverages.map((ma) =>
          createMovingAverageDataset(reAnalyzedCandles, ma.value, ma.label)
        ),
        ...(activeVisualStrategy === "gapFadeV1"
          ? createGapFadeDataset(reAnalyzedCandles)
          : []),
      ],
    });
  };

  const getChartTitle = () => {
    const base = dayjs(date);

    if (viewMode === "day") {
      return `📅 Anzeige: ${base.format("dddd, DD.MM.YYYY")} (Tagesansicht)`;
    }

    if (viewMode === "week") {
      const monday = base.startOf("isoWeek");
      const friday = base.startOf("isoWeek").add(4, "day");
      return `📅 Anzeige: KW ${base.isoWeek()} – ${monday.format(
        "DD.MM.YYYY"
      )} bis ${friday.format("DD.MM.YYYY")} (Wochenansicht)`;
    }

    if (viewMode === "month") {
      return `📅 Anzeige: ${base.format("MMMM YYYY")} (Monatsansicht)`;
    }

    return "";
  };

  // für spätere manuelle Nutzung lassen
  const handleSelect = (candle) => {
    // setSelectedCandle(candle);
    onSelect?.(candle);
  };

  const getRangeDates = (baseDate) => {
    const base = new Date(baseDate);
    const dates = [];

    if (viewMode === "day") {
      if (includePreviousDay) {
        const prev = new Date(base);
        prev.setDate(base.getDate() - 1);
        dates.push(prev.toISOString().split("T")[0]); // Vortag
      }
      dates.push(baseDate); // aktueller Tag
      return dates;
    }

    if (viewMode === "week") {
      const start = new Date(base);
      start.setDate(start.getDate() - start.getDay() + 1); // Montag
      for (let i = 0; i < 5; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        dates.push(d.toISOString().split("T")[0]);
      }
    }

    if (viewMode === "month") {
      const start = new Date(base.getFullYear(), base.getMonth(), 1);
      const end = new Date(base.getFullYear(), base.getMonth() + 1, 0);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        if (d.getDay() !== 0 && d.getDay() !== 6) {
          dates.push(d.toISOString().split("T")[0]);
        }
      }
    }

    return dates;
  };

  useEffect(() => {
    const loadData = async () => {
      if (!date) return;
      console.log("🔁 Lade Daten für:", date, viewMode);
      // console.log(`🧪 [Mock] Verwende ${filtered.length} Kerzen für ${symbol} am ${date}`);
      setIsLoading(true);

      const dates = getRangeDates(date);
      const allData = [];

      for (const d of dates) {
        const response = await fetchIntradayData(symbol, interval, d);
        if (response.success && Array.isArray(response.data)) {
          allData.push(...response.data);
        } else {
          console.warn(`⚠️ Keine Daten für ${d}`);
        }
      }

      setCandles(allData); // ⬅ wichtig für den späteren Strategy-Effekt
      console.log("📊 Chart erhält Candles:", allData);
      const analyzed = analyzeCandles(allData, [activeVisualStrategy]);
      setCandles(allData);
      setAnalyzedCandles(analyzed);
      updateChartData(analyzed);
      onLoad?.(analyzed);
      setIsLoading(false);
    };

    loadData();
  }, [date, symbol, interval, viewMode]);

  useEffect(() => {
    if (candles.length > 0) {
      const reAnalyzed = analyzeCandles(
        candles,
        activeVisualStrategy ? [activeVisualStrategy] : []
      );
      setAnalyzedCandles(reAnalyzed);
      updateChartData(reAnalyzed);
    }
  }, [activeVisualStrategy, candles]);

  useEffect(() => {
    console.log("🔁 Lade Daten für:", date, viewMode);
  }, [date, viewMode]);

  useEffect(() => {
    console.log("📊 [BasicChart] TRIGGER: ", { date, viewMode });
  }, [date, viewMode]);

  return (
    <div className="container">
      <h2 className="title">Intraday-Chart Analyse</h2>

      <div className="chart-params">
        <div className="param-group">
          <label>Symbol:</label>
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            <option value="SPY">S&P 500 (SPY)</option>
            {/* Weitere Symbole nach Bedarf */}
          </select>
        </div>

        <div className="param-group">
          <label>Intervall:</label>
          <select
            value={interval}
            onChange={(e) => setInterval(e.target.value)}>
            <option value="15min">15min</option>
            <option value="5min">5min</option>
            <option value="1min">1min</option>
          </select>
        </div>

        <div className="param-group">
          <label>📌 Signal-Muster anzeigen:</label>
          <select
            value={activeVisualStrategy}
            onChange={(e) => setActiveVisualStrategy(e.target.value)}>
            <option value="">– keine –</option>
            <option value="gapFadeV1">Gap Fade</option>
            <option value="hammer">Hammer</option>
            <option value="hammer+rsi">Hammer + RSI</option>
            <option value="shootingStar">Shooting Star</option>
            <option value="smaCross+rsi">SMA Cross + RSI</option>
          </select>
        </div>
      </div>
      <h4 style={{ color: "#facc15", marginBottom: "0.5rem" }}>
        {getChartTitle()}
      </h4>

      <LoadingOrError isLoading={isLoading} chartData={chartData} />

      {!isLoading && chartData?.datasets?.length > 0 && (
        <div className="chart-container">
          <Line
            data={chartData}
            options={createChartOptions(
              handleSelect,
              analyzedCandles,
              viewMode
            )}
          />
        </div>
      )}
    </div>
  );
}

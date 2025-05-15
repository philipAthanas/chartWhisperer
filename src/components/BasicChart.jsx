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

// Analyse & Daten
import { mockFetchIntradayData as fetchIntradayData } from "../api/mockFetchIntradayData.js";
import { analyzeCandles } from "../analysis/analyzeCandles.js";

// Chart-Datasets
import { createCourseDotsDataset } from "../features/chart/createCourseDotsDataset.js";
import { createSignalDataset } from "../features/signals/createSignalDataset.js";
import { createMovingAverageDataset } from "../analysis/indicators/movingAverageCalculator.js";
import { createChartOptions } from "../features/chart/createChartOptions.js";

import { createSmaCrossDebugDataset } from "../features/signals/createSmaCrossDebugDataset.js";
import { createStopLossDataset } from "../features/stops/createStopLossDataset.js";

// Strategie-spezifisches

import { createGapFadeDataset } from "../strategies/gapFade/chart/createGapFadeDataset.js";
import { createSyntheticPreviousClose } from "../strategies/gapFade/utils/generateSyntheticCandle.js";

// UI-Komponente
import LoadingOrError from "./LoadingOrError.jsx";
import { activeConfig } from "@/config/technicalAnalysisConfig.js";
import { visualStrategyManager } from "../features/chart/visualStrategyManager.js";

// Utils
import { groupCandlesByDate } from "@/utils/groupByDate.js";

// Zeitformatierung
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import weekday from "dayjs/plugin/weekday";
import localizedFormat from "dayjs/plugin/localizedFormat";
import "dayjs/locale/de";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  TimeScale
);

dayjs.extend(isoWeek);
dayjs.extend(weekday);
dayjs.extend(localizedFormat);
dayjs.locale("de");

const ALWAYS_ON_SIGNALS = [
  "hammer",
  "hammerplusrsi",
  "shootingstar",
  "smacrosswithrsi",
];

export default function BasicChart({
  date,
  symbol = "SPY",
  onSymbolChange,
  viewMode = "day",
  onSelect,
  onLoad,
  includePreviousDay = false,
}) {
  const [candles, setCandles] = useState([]);
  const [analyzedCandles, setAnalyzedCandles] = useState([]);
  console.log("[Debug] analyzedCandles:", analyzedCandles);

  const [interval, setInterval] = useState("15min");
  const [activeVisualStrategy, setActiveVisualStrategy] = useState("");
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [chartOptions, setChartOptions] = useState(() =>
    createChartOptions(() => {}, [], viewMode)
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleSelect = (candle) => {
    onSelect?.(candle);
  };

  const updateChart = (candlesToUse) => {
    const strategyVisuals =
      visualStrategyManager[activeVisualStrategy]?.getChartVisuals?.(
        candlesToUse
      ) || {};

    setChartData({
      labels: candlesToUse.map((c) => c.time),
      datasets: [
        createCourseDotsDataset(candlesToUse, symbol, interval),
        createSignalDataset(candlesToUse, [
          activeVisualStrategy,
          ...ALWAYS_ON_SIGNALS,
        ]),
        createSmaCrossDebugDataset(candlesToUse),
        createStopLossDataset(candlesToUse),
        ...activeConfig.movingAverages.map((ma) =>
          createMovingAverageDataset(candlesToUse, ma.value, ma.label)
        ),
        ...(strategyVisuals.datasets || []),
      ],
    });

    setChartOptions(
      createChartOptions(
        handleSelect,
        candlesToUse,
        viewMode,
        strategyVisuals.annotations
      )
    );
  };

  const getRangeDates = (baseDate) => {
    const base = new Date(baseDate);
    const dates = [];

    if (viewMode === "day") {
      if (includePreviousDay) {
        const prev = new Date(base);
        prev.setDate(base.getDate() - 1);
        dates.push(prev.toISOString().split("T")[0]);
      }
      dates.push(baseDate);
    }

    if (viewMode === "week") {
      const start = new Date(base);
      start.setDate(start.getDate() - start.getDay() + 1);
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

  useEffect(() => {
    const loadData = async () => {
      if (!date) return;
      setIsLoading(true);

      const dates = getRangeDates(date);
      const allData = [];

      for (const d of dates) {
        const response = await fetchIntradayData(symbol, interval, d, {
          includePreviousDay:
            includePreviousDay &&
            activeVisualStrategy === "gapfade" &&
            d === date,
        });

        if (response.success && Array.isArray(response.data)) {
          allData.push(...response.data);
        } else {
          console.warn(`⚠️ Keine Daten für ${d}`);
        }
      }

      // Gruppieren nach YYYY-MM-DD
      const grouped = groupCandlesByDate(allData);
      const todayCandles = grouped[date] ?? [];

      // ➕ Synthetische Candle für Gap-Fade
      if (
        includePreviousDay &&
        grouped &&
        Object.keys(grouped).length > 1 &&
        activeVisualStrategy === "gapfade"
      ) {
        const previousDay = Object.keys(grouped)
          .filter((d) => d < date)
          .sort()
          .pop();

        const prevDayCandles = grouped[previousDay];
        const lastPrevCandle = prevDayCandles?.[prevDayCandles.length - 1];

        if (lastPrevCandle) {
          const synthetic = createSyntheticPreviousClose(lastPrevCandle);
          todayCandles.unshift(synthetic);
        }
      }

      const strategies = activeVisualStrategy
        ? [activeVisualStrategy, ...ALWAYS_ON_SIGNALS]
        : [...ALWAYS_ON_SIGNALS];
      const analyzed = analyzeCandles(allData, strategies);

      if (
        includePreviousDay &&
        grouped &&
        Object.keys(grouped).length > 1 &&
        activeVisualStrategy === "gapfade"
      ) {
        const previousDay = Object.keys(grouped)
          .filter((d) => d < date)
          .sort()
          .pop();

        const prevDayCandles = grouped[previousDay];
        const lastPrevCandle = prevDayCandles?.[prevDayCandles.length - 1];

        if (lastPrevCandle) {
          const synthetic = createSyntheticPreviousClose(lastPrevCandle);
          todayCandles.unshift(synthetic); // virtuelle Kerze voranstellen
        }
      }

      setCandles(todayCandles);
      setAnalyzedCandles(analyzed);
      updateChart(analyzed);
      onLoad?.(analyzed);
      setIsLoading(false);
    };

    loadData();
  }, [date, symbol, interval, viewMode]);

  useEffect(() => {
    if (candles.length > 0) {
      const strategies = activeVisualStrategy ? [activeVisualStrategy] : [];
      const reAnalyzed = analyzeCandles(candles, strategies);

      console.log(
        "[Debug] gapfade Candles:",
        reAnalyzed.filter((c) => c.sources?.includes("gapfade"))
      );
      console.log("[Debug] gapfade Dataset:", createGapFadeDataset(reAnalyzed));

      setAnalyzedCandles(reAnalyzed);
      updateChart(reAnalyzed);
    }
  }, [activeVisualStrategy]);

  return (
    <div className="container">
      <h2 className="title">Intraday-Chart Analyse</h2>

      <div className="chart-params">
        <div className="param-group">
          <label>Symbol:</label>
          <select
            value={symbol}
            onChange={(e) => onSymbolChange?.(e.target.value)}>
            <option value="SPY">S&P 500 (SPY)</option>
            <option value="SIGNALTEST">🧪 Signal-Testdaten</option>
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
          <label>📌 Strategie-Modus:</label>
          <select
            value={activeVisualStrategy}
            onChange={(e) => setActiveVisualStrategy(e.target.value)}>
            <option value="">Keine Strategie gewählt</option>
            <option value="gapfade">Gap Fade</option>
          </select>
        </div>
      </div>

      <h4 style={{ color: "#facc15", marginBottom: "0.5rem" }}>
        {getChartTitle()}
      </h4>

      <LoadingOrError isLoading={isLoading} chartData={chartData} />

      {!isLoading && chartData?.datasets?.length > 0 && (
        <div className="chart-container">
          <Line data={chartData} options={chartOptions} />
        </div>
      )}
    </div>
  );
}

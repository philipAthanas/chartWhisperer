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
import { createChartOptions } from "../features/chart/createChartOptions.js";
import { createAllChartDatasets } from "../features/chart/createAllChartDatasets.js";
import { signalDatasetForBuySell } from "@/features/chart/signalDatasetForBuySell";

// UI-Komponente
import LoadingOrError from "./LoadingOrError.jsx";
import { activeConfig } from "@/config/technicalAnalysisConfig.js";

// strategies
import {
  getActiveStrategies,
  getStrategyById,
  strategySettings,
} from "@/strategies/index.js";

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

export default function BasicChart({
  date,
  symbol = "SPY",
  visuals = {}, // ✅ zentrale Visuals von außen
  onSymbolChange,
  viewMode = "day",
  onSelect,
  onLoad,
  includePreviousDay = false,
  injectedCandles = null,
}) {
  const [interval, setInterval] = useState("15min");
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [chartOptions, setChartOptions] = useState(() =>
    createChartOptions(() => {}, [], viewMode)
  );
  const [isLoading, setIsLoading] = useState(false);

  const activeStrategyIds = getActiveStrategies(); // z.B. ["hammer"]
  const strategyLabel = getStrategyById(activeStrategyIds[0])?.label || "–";

  const handleSelect = (candle) => {
    onSelect?.(candle);
  };

  const selectedDate = dayjs(date).format("YYYY-MM-DD");

  const updateChart = (candlesToUse) => {
    const baseSignals = strategySettings.showSimpleSignalVisuals
      ? activeStrategyIds
      : [];

    const datasets = createAllChartDatasets(
      candlesToUse,
      baseSignals,
      symbol,
      interval,
      activeConfig,
      selectedDate
    );

    console.log("📈 Chart-Datasets:", datasets);

    const buySellSignals = signalDatasetForBuySell(candlesToUse);

    setChartData({
      labels: candlesToUse.map((c) => c.time),
      datasets: [
        ...datasets, // ✅ Jetzt wird die oben erzeugte Variable verwendet
        ...[].concat(buySellSignals || []),
        ...(visuals.datasets || []),
      ],
    });

    setChartOptions(
      createChartOptions(
        handleSelect,
        candlesToUse,
        viewMode,
        visuals.annotations || [],
        selectedDate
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

      if (injectedCandles && Array.isArray(injectedCandles)) {
        console.log("🧪 Verwende direkt übergebene Candle-Daten");
        updateChart(injectedCandles);
        setIsLoading(false);
        return;
      }

      const dates = getRangeDates(date);
      const allData = [];

      for (const d of dates) {
        const response = await fetchIntradayData(symbol, interval, d, {
          includePreviousDay,
        });

        if (response.success && Array.isArray(response.data)) {
          allData.push(...response.data);
        } else {
          console.warn(`⚠️ Keine Daten für ${d}`);
        }
      }

      const grouped = groupCandlesByDate(allData);
      let _todayCandles = grouped[date] ?? [];

      // Optional: externe Visual-Preprocessing Hooks
      const inject = visuals?.injectSyntheticCandles;
      if (typeof inject === "function") {
        _todayCandles = inject(_todayCandles, grouped, date);
      }
      const analyzed = analyzeCandles(allData, activeStrategyIds);
      updateChart(analyzed);
      onLoad?.(analyzed);
      setIsLoading(false);
    };

    loadData();
  }, [date, symbol, interval, viewMode, visuals]);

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
            <option value="1min">1min</option>
            <option value="5min">5min</option>
            <option value="15min">15min</option>
            <option value="30min">30min</option>
            <option value="60min">60min</option>
          </select>
        </div>
      </div>
      <p>Aktive Strategie: {strategyLabel}</p>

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

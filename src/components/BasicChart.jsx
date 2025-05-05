import React, { useEffect, useState, useRef } from "react";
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

// Eigene Imports
// import { mockFetchIntradayData as fetchIntradayData } from "@/api/mockFetchIntradayData.js";
import { fetchIntradayData } from "@/api/fetchIntradayData.js";
import { analyzeCandles } from "@/features/analyzeCandles.js";
import { createCourseDotsDataset } from "@/features/createCourseDotsDataset.js";
import { createSignalDataset } from "@/features/createSignalDataset.js";
import { createMovingAverageDataset } from "@/utils/indicators/movingAverageCalculator.js";
import { createChartOptions } from "@/features/createChartOptions.js";
import { activeConfig } from "@/config/technicalAnalysisConfig.js";

import ChartControls from "./ChartControls.jsx";
import LoadingOrError from "./LoadingOrError.jsx";
import { createSmaCrossDebugDataset } from "@/features/createSmaCrossDebugDataset.js";
import { orderManager } from "@/order/orderManager.js";
// import PerformanceSummary from "./PerformanceSummary.jsx"; erst nutzen, wenn in TradeReplayer auskommentiert
import { riskManager } from "@/order/riskManager.js";
import { createStopLossDataset } from "@/features/createStopLossDataset.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  TimeScale
);

export default function BasicChart({ date, onSelect, onLoad }) {
  const [candles, setCandles] = useState([]);
  const [analyzedCandles, setAnalyzedCandles] = useState([]);
  const [selectedCandle, setSelectedCandle] = useState(null);
  const [symbol, setSymbol] = useState("SPY");
  const [interval, setInterval] = useState("15min");
  const [activeStrategies, setActiveStrategies] = useState([]);
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [isLoading, setIsLoading] = useState(false);
  const fallbackTries = useRef(0);

  // 🆙 Funktion zum Aktualisieren des Chart-Datasets
  const updateChartData = (reAnalyzedCandles) => {
    setChartData({
      labels: reAnalyzedCandles.map((c) => c.time),
      datasets: [
        createCourseDotsDataset(reAnalyzedCandles, symbol, interval), // 📈 Kursdots
        createSignalDataset(reAnalyzedCandles, activeStrategies), // 🛎️ Kauf-/Verkaufs-Signale
        createSmaCrossDebugDataset(reAnalyzedCandles), // 🧪 Debug: SMA Crosses visualisieren
        createStopLossDataset(reAnalyzedCandles), // 🆕 neue StopLoss-Punkte
        ...activeConfig.movingAverages.map(
          (
            ma // 📏 SMA Linien (50/200 oder 10/20 bei Test)
          ) => createMovingAverageDataset(reAnalyzedCandles, ma.value, ma.label)
        ),
      ],
    });
  };

  const toggleStrategy = (strategy) => {
    setActiveStrategies((prev) =>
      prev.includes(strategy)
        ? prev.filter((s) => s !== strategy)
        : [...prev, strategy]
    );
  };

  const handleSelect = (candle) => {
    setSelectedCandle(candle);
    onSelect?.(candle);
  };

  const handleBuy = () => {
    if (!selectedCandle) return;

    const entryPrice = selectedCandle.close;
    const { quantity } = riskManager.calculatePosition(entryPrice);
    const stopLossPrice = riskManager.calculateStopLoss(entryPrice);

    if (quantity <= 0) {
      alert("📉 Kapital oder Risiko zu niedrig für einen Trade.");
      return;
    }

    orderManager.openTrade({
      symbol: selectedCandle.symbol || symbol,
      type: "buy",
      entryPrice,
      quantity,
      stopLossPrice,
      time: selectedCandle.time,
    });

    // 🧠 StopLoss für Visualisierung an Candle hängen
    selectedCandle.stopLossPrice = stopLossPrice;

    console.log("🟢 Buy Trade ausgeführt!", selectedCandle);
  };

  const handleSell = () => {
    if (!selectedCandle) return;
    orderManager.openTrade({
      symbol: selectedCandle.symbol || symbol,
      type: "sell",
      entryPrice: selectedCandle.close,
      quantity: 1,
      time: selectedCandle.time,
    });
    console.log("🔴 Sell Trade ausgeführt!", selectedCandle);
  };

  useEffect(() => {
    const loadData = async (customDate = date) => {
      setIsLoading(true);

      try {
        const response = await fetchIntradayData(symbol, interval, customDate);

        if (!response.success) {
          console.warn(
            `⚠️ Keine Daten für ${customDate}. Kein weiterer Versuch.`
          );
          return;
        }

        fallbackTries.current = 0;
        const analyzed = analyzeCandles(response.data, activeStrategies);

        setCandles(response.data);
        setAnalyzedCandles(analyzed);
        updateChartData(analyzed);
        onLoad?.(analyzed);
      } finally {
        setIsLoading(false);
      }
    };
    if (date) {
      console.log(`📈 Lade Chartdaten für ${date}`);
      loadData(date); // ⬅ explizite Übergabe des Props „date“
    }
  }, [date, symbol, interval, activeStrategies, onLoad]);

  // 2️⃣ Nur Strategie-Wechsel
  useEffect(() => {
    if (candles.length > 0) {
      const reAnalyzed = analyzeCandles(candles, activeStrategies);
      setAnalyzedCandles(reAnalyzed); // 🆕
      updateChartData(reAnalyzed);
    }
  }, [activeStrategies]);

  return (
    <div className="container">
      <h2 className="title">Intraday-Chart Analyse</h2>

      <ChartControls
        symbol={symbol}
        setSymbol={setSymbol}
        interval={interval}
        setInterval={setInterval}
        date={date}
        activeStrategies={activeStrategies}
        toggleStrategy={toggleStrategy}
      />

      <LoadingOrError isLoading={isLoading} chartData={chartData} />

      {!isLoading && chartData?.datasets?.length > 0 && (
        <div className="chart-container">
          <Line
            data={chartData}
            options={createChartOptions(handleSelect, analyzedCandles)}
          />
        </div>
      )}

      {selectedCandle && (
        <div className="trade-buttons">
          {selectedCandle.signal === "Buy" && (
            <button className="trade-button buy" onClick={handleBuy}>
              ➕ Kaufen
            </button>
          )}
          {selectedCandle.signal === "Sell" && (
            <button className="trade-button sell" onClick={handleSell}>
              ➖ Verkaufen
            </button>
          )}
        </div>
      )}
      <div className="performance-wrapper">{/* <PerformanceSummary /> */}</div>
    </div>
  );
}

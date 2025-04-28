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
import { fetchIntradayData } from "@/api/fetchIntradayData";
import { analyzeCandles } from "@/features/analyzeCandles";
import { createCourseDotsDataset } from "@/features/createCourseDotsDataset";
import { createSignalDataset } from "@/features/createSignalDataset";
import { createMovingAverageDataset } from "@/utils/indicators/movingAverageCalculator";
import { createChartOptions } from "@/features/createChartOptions";
import { activeConfig } from "@/config/technicalAnalysisConfig";

import ChartControls from "./ChartControls";
import LoadingOrError from "./LoadingOrError";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  TimeScale
);

export default function BasicChart({ onSelect, onLoad }) {
  const [candles, setCandles] = useState([]);
  const [symbol, setSymbol] = useState("SPY");
  const [interval, setInterval] = useState("15min");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [activeStrategies, setActiveStrategies] = useState(["hammer"]);
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [isLoading, setIsLoading] = useState(false);
  const fallbackTries = useRef(0);

  // Strategie toggeln
  const toggleStrategy = (strategy) => {
    setActiveStrategies((prev) =>
      prev.includes(strategy)
        ? prev.filter((s) => s !== strategy)
        : [...prev, strategy]
    );
  };

  // Candle auswählen und nach außen geben
  const handleSelect = (candle) => {
    onSelect?.(candle);
  };

  // 1️⃣ Daten neu laden bei Symbol / Intervall / Datum Wechsel
  useEffect(() => {
    const loadData = async (customDate = date, tries = 0) => {
      setIsLoading(true);

      try {
        const response = await fetchIntradayData(symbol, interval, customDate);

        if (!response.success) {
          if (tries >= 3) {
            console.error("Fehler beim Laden:", response.message);
            return;
          }

          const previousDay = new Date(
            new Date(customDate).getTime() - 24 * 60 * 60 * 1000
          )
            .toISOString()
            .split("T")[0];

          console.warn(
            `Keine Daten für ${customDate}, wechsle auf ${previousDay}`
          );
          await loadData(previousDay, tries + 1);
          return;
        }

        fallbackTries.current = 0;
        const analyzedCandles = analyzeCandles(response.data, activeStrategies);
        setCandles(analyzedCandles);
        onLoad?.(analyzedCandles);

        // ✅ WICHTIG: sofort Chart aktualisieren
        setChartData({
          labels: analyzedCandles.map((c) => c.time),
          datasets: [
            createCourseDotsDataset(analyzedCandles, symbol, interval),
            createSignalDataset(analyzedCandles, activeStrategies),
            ...activeConfig.movingAverages.map((ma) =>
              createMovingAverageDataset(analyzedCandles, ma.value, ma.label)
            ),
          ],
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [symbol, interval, date]); // nur Symbol, Intervall, Datum triggern API-Call

  // 2️⃣ Nur bei Strategie-Wechsel neu analysieren
  useEffect(() => {
    if (candles.length > 0) {
      const reAnalyzedCandles = analyzeCandles(candles, activeStrategies);

      setCandles(reAnalyzedCandles);
      setChartData({
        labels: reAnalyzedCandles.map((c) => c.time),
        datasets: [
          createCourseDotsDataset(reAnalyzedCandles, symbol, interval),
          createSignalDataset(reAnalyzedCandles, activeStrategies),
          ...activeConfig.movingAverages.map((ma) =>
            createMovingAverageDataset(reAnalyzedCandles, ma.value, ma.label)
          ),
        ],
      });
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
        setDate={setDate}
        activeStrategies={activeStrategies}
        toggleStrategy={toggleStrategy}
      />

      <LoadingOrError isLoading={isLoading} chartData={chartData} />

      {!isLoading && chartData?.datasets?.length > 0 && (
        <div className="chart-container">
          <Line
            data={chartData}
            options={createChartOptions(handleSelect, candles)}
          />
        </div>
      )}
    </div>
  );
}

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
  // eslint-disable-next-line no-unused-vars
  const [selectedCandle, setSelectedCandle] = useState(null);
  const [symbol, setSymbol] = useState("SPY");
  const [interval, setInterval] = useState("15min");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [activeStrategies, setActiveStrategies] = useState(["hammer"]);
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [isLoading, setIsLoading] = useState(false);
  const fallbackTries = useRef(0);

  // Strategien einzeln an/abwählen
  const toggleStrategy = (strategy) => {
    setActiveStrategies((prev) =>
      prev.includes(strategy)
        ? prev.filter((s) => s !== strategy)
        : [...prev, strategy]
    );
  };

  // Candle auswählen und nach außen übergeben
  const handleSelect = (candle) => {
    setSelectedCandle(candle);
    onSelect?.(candle);
  };

  useEffect(() => {
    const loadData = async () => {
      setSelectedCandle(null); // Reset SignalTester bei neuen Daten
      setIsLoading(true);

      try {
        const response = await fetchIntradayData(symbol, interval, date);

        if (!response.success) {
          if (fallbackTries.current >= 3) {
            console.error("Fehler beim Laden:", response.message);
            return;
          }
          fallbackTries.current += 1;
          const previousDay = new Date(
            new Date(date).getTime() - 24 * 60 * 60 * 1000
          )
            .toISOString()
            .split("T")[0];
          console.warn(`Keine Daten für ${date}, wechsle auf ${previousDay}`);
          setDate(previousDay);
          return;
        }

        fallbackTries.current = 0;

        const analyzedCandles = analyzeCandles(response.data, activeStrategies);
        setCandles(analyzedCandles);
        onLoad?.(analyzedCandles); // ← wichtig!

        setChartData({
          labels: analyzedCandles.map((c) => c.time),
          datasets: [
            createCourseDotsDataset(analyzedCandles, symbol, interval),
            createSignalDataset(analyzedCandles),
            createMovingAverageDataset(analyzedCandles, 50, "SMA 50"),
            createMovingAverageDataset(analyzedCandles, 200, "SMA 200"),
          ],
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [symbol, interval, date, activeStrategies]);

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

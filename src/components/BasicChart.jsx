import React, { useEffect, useState, useRef } from "react";
import {
  createSignalDataset,
  createCourseDotsDataset,
} from "../features/VisualSignals";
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

import { detectHammer } from "../utils/signals/detectHammer";
import { detectHammerPlusRSI } from "../utils/signals/detectHammerPlusRSI";
import { detectShootingStar } from "../utils/signals/detectShootingStar";
import { calculateRSI } from "../utils/indicators/rsiCalculator";
import { calculateSMA } from "../utils/indicators/movingAverageCalculator";
import { createMovingAverageDataset } from "../utils/indicators/movingAverageCalculator";
import { detectSmaCrossWithRsi } from "../utils/signals/detectSmaCrossWithRsi";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  TimeScale
);

// Symbole & Intervalle
const symbols = [{ label: "S&P 500 (SPY)", value: "SPY" }];
const intervals = ["1min", "5min", "15min", "30min", "60min"];

// Erlaubte Strategien
const strategies = [
  { label: "Hammer", value: "hammer" },
  { label: "Hammer + RSI", value: "hammerPlusRSI" },
  { label: "Shooting Star", value: "shootingStar" },
  { label: "SMA Cross + RSI", value: "smaCrossWithRsi" },
];

// Fetch-Funktion
const fetchIntradayData = async (symbol, interval, date) => {
  try {
    const startDate = date;
    const endDate = new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    const url = `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=${interval}&start_date=${startDate}&end_date=${endDate}&apikey=${
      import.meta.env.VITE_TWELVE_API_KEY
    }`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data || !data.values || data.values.length === 0) {
      return { success: false, message: data.message || "Keine Daten" };
    }

    const candles = data.values
      .map((entry) => ({
        time: new Date(entry.datetime),
        close: parseFloat(entry.close),
        open: parseFloat(entry.open),
        high: parseFloat(entry.high),
        low: parseFloat(entry.low),
        volume: parseFloat(entry.volume),
      }))
      .reverse();

    return { success: true, data: candles };
  } catch (error) {
    return { success: false, message: error.message || "Unbekannter Fehler" };
  }
};

export default function BasicChart({ onSelect, onLoad }) {
  const [candles, setCandles] = useState([]);
  const [symbol, setSymbol] = useState("SPY");
  const [interval, setInterval] = useState("15min");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [strategy, setStrategy] = useState("hammer");
  const fallbackTries = useRef(0);

  useEffect(() => {
    const loadData = async () => {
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

        const closes = response.data.map((c) => c.close);

        if (closes.length >= 14) {
          const rsiValues = calculateRSI(closes);
          const sma50 = calculateSMA(closes, 50);
          const sma200 = calculateSMA(closes, 200);

          const enrichedCandles = response.data.map((candle, idx) => {
            const base = {
              ...candle,
              rsi: rsiValues[idx] ?? null,
              sma50: sma50[idx] ?? null,
              sma200: sma200[idx] ?? null,
            };

            let signal = "Hold";
            let source = null;

            if (strategy === "hammer") {
              signal = detectHammer(base);
              source = "hammer";
            } else if (strategy === "hammerPlusRSI") {
              signal = detectHammerPlusRSI(base);
              source = "hammer";
            } else if (strategy === "shootingStar") {
              signal = detectShootingStar(base);
              source = "shootingStar";
            } else if (strategy === "smaCrossWithRsi") {
              signal = detectSmaCrossWithRsi(base);
              source = "smaCross";
            }

            return { ...base, signal, source };
          });

          setCandles(enrichedCandles);
          onLoad?.(enrichedCandles);

          setChartData({
            labels: enrichedCandles.map((d) => d.time),
            datasets: [
              createCourseDotsDataset(enrichedCandles, symbol, interval),
              createSignalDataset(enrichedCandles),
              createMovingAverageDataset(enrichedCandles, 50, "SMA 50"),
              createMovingAverageDataset(enrichedCandles, 200, "SMA 200"),
            ],
          });
        } else {
          console.error("Nicht genug Daten für RSI-Berechnung.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [symbol, interval, date, strategy]);

  return (
    <div className="container">
      <h2 className="title">Intraday-Chart Analyse</h2>

      <div className="chart-controls">
        <div>
          <label>Signal-Strategie:</label>
          <select
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}>
            {strategies.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Symbol:</label>
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            {symbols.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Intervall:</label>
          <select
            value={interval}
            onChange={(e) => setInterval(e.target.value)}>
            {intervals.map((int) => (
              <option key={int} value={int}>
                {int}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Datum:</label>
          <input
            type="date"
            value={date}
            max={new Date().toISOString().split("T")[0]}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <p className="subtitle">⏳ Lade Daten ...</p>
      ) : chartData?.datasets?.length > 0 ? (
        <div className="chart-container">
          <Line
            data={chartData}
            options={{
              onClick: (e, elements) => {
                if (elements.length > 0) {
                  const index = elements[0].index;
                  const selected = candles[index];
                  onSelect?.(selected);
                }
              },
              scales: {
                x: {
                  type: "time",
                  time: {
                    unit: "hour",
                    tooltipFormat: "dd.MM.yyyy HH:mm",
                  },
                  ticks: { color: "#facc15" },
                },
                y: {
                  ticks: { color: "#facc15" },
                },
              },
              plugins: {
                tooltip: {
                  mode: "nearest",
                  intersect: false,
                  callbacks: {
                    label: function (context) {
                      const datasetLabel = context.dataset.label;
                      const point = context.raw;

                      if (datasetLabel === "Signale" && point && point.signal) {
                        const value = context.parsed.y;
                        return [
                          `${
                            point.signal === "Buy"
                              ? "🟢 Kaufsignal"
                              : "🔴 Verkaufssignal"
                          }`,
                          `Kurs: ${value.toFixed(2)} $`,
                          point.open !== undefined
                            ? `Open: ${point.open.toFixed(2)} $`
                            : "",
                          point.close !== undefined
                            ? `Close: ${point.close.toFixed(2)} $`
                            : "",
                          point.high !== undefined
                            ? `High: ${point.high.toFixed(2)} $`
                            : "",
                          point.low !== undefined
                            ? `Low: ${point.low.toFixed(2)} $`
                            : "",
                          point.rsi !== undefined && point.rsi !== null
                            ? `RSI: ${point.rsi.toFixed(2)}`
                            : "",
                        ].filter(Boolean);
                      }

                      return null;
                    },
                    title: function (context) {
                      const datasetLabel = context[0].dataset.label;
                      const point = context[0].raw;
                      if (datasetLabel === "Signale" && point && point.signal) {
                        const date = context[0].parsed.x;
                        return new Date(date).toLocaleString("de-DE", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        });
                      }
                      return null;
                    },
                  },
                  bodyColor: "#facc15",
                  titleColor: "#facc15",
                },
                legend: {
                  labels: { color: "#facc15" },
                },
              },
            }}
          />
        </div>
      ) : (
        <p className="subtitle">Keine Daten verfügbar.</p>
      )}
    </div>
  );
}

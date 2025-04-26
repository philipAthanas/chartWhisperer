// BasicChart.jsx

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
import { calculateRSI } from "../utils/indicators/rsiCalculator";
import { detectHammerPlusRSI } from "../utils/signals/detectHammerPlusRSI";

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
  const [selectedStrategy, setSelectedStrategy] = useState("Hammer+RSI");

  const fallbackTries = useRef(0);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const response = await fetchIntradayData(symbol, interval, date);

      if (!response.success) {
        if (fallbackTries.current >= 3) {
          console.error("Fehler beim Laden:", response.message);
          setIsLoading(false);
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

      fallbackTries.current = 0; // Reset bei Erfolg

      // RSI berechnen
      const closes = response.data.map((c) => c.close);

      // WICHTIG: Sicherstellen, dass es genug Daten gibt
      if (closes.length >= 14) {
        const rsiValues = calculateRSI(closes);

        const dataWithSignals = response.data.map((candle, idx) => {
          const enrichedCandle = {
            ...candle,
            rsi: rsiValues[idx] ?? null,
          };
          return {
            ...enrichedCandle,
            signal:
              selectedStrategy === "Hammer+RSI"
                ? detectHammerPlusRSI(enrichedCandle)
                : detectHammer(enrichedCandle),
          };
        });

        console.log("✅ Angereicherte Candles:", dataWithSignals);

        setCandles(dataWithSignals);
        onLoad?.(dataWithSignals);

        setChartData({
          labels: dataWithSignals.map((d) => d.time),
          datasets: [
            createCourseDotsDataset(dataWithSignals, symbol, interval),
            createSignalDataset(dataWithSignals),
          ],
        });
      } else {
        console.error("Nicht genug Daten für RSI-Berechnung.");
      }
      setIsLoading(false);
    };

    loadData();
  }, [symbol, interval, date, selectedStrategy, onLoad]);

  return (
    <div className="container">
      <h2 className="title">Intraday-Chart Analyse</h2>

      {/* Steuerung */}
      <div className="chart-controls">
        {/* Toggle-Button */}
        <div>
          <label>Signal-Strategie:</label>
          <select
            value={selectedStrategy}
            onChange={(e) => setSelectedStrategy(e.target.value)}>
            <option value="Hammer+RSI">Hammer + RSI</option>
            <option value="Hammer">Nur Hammer</option>
          </select>
        </div>
        {/* Symbol-Auswahl */}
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

        {/* Intervall-Auswahl */}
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

        {/* Datumsauswahl */}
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

      {/* Chart */}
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
                  mode: "index",
                  intersect: false,
                  callbacks: {
                    label: function (context) {
                      const datasetLabel = context.dataset.label;
                      const value = context.parsed.y;
                      const rawPoint = context.raw;

                      if (
                        datasetLabel === "Signale" &&
                        rawPoint &&
                        rawPoint.signal
                      ) {
                        if (rawPoint.signal === "Buy") {
                          return `Kaufsignal: ${value.toFixed(2)} $`;
                        }
                        if (rawPoint.signal === "Sell") {
                          return `Verkaufssignal: ${value.toFixed(2)} $`;
                        }
                      }

                      return `Kurs: ${value.toFixed(2)} $`;
                    },
                    title: function (context) {
                      const date = context[0].parsed.x;
                      return new Date(date).toLocaleString("de-DE", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      });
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

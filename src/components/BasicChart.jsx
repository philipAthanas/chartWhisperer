// BasicChart.jsx – Intraday Analyse mit modularen Signalen
import React, { useEffect, useState, useRef } from "react";
import { createSignalDataset } from "../features/VisualSignals"; // 👈 modular importiert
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
      return {
        success: false,
        message: data.message || "Keine Daten vorhanden",
      };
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

  const fallbackTries = useRef(0);
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);

      const response = await fetchIntradayData(symbol, interval, date);

      if (!response.success) {
        if (fallbackTries.current >= 3) {
          console.error(
            "⚠️ Daten konnten nach mehreren Versuchen nicht geladen werden:",
            response.message
          );
          setIsLoading(false);
          return;
        }

        fallbackTries.current += 1;
        const previousDay = new Date(
          new Date(date).getTime() - 24 * 60 * 60 * 1000
        )
          .toISOString()
          .split("T")[0];
        console.warn("⚠️ Keine Daten für", date, "- wechsle auf", previousDay);
        setDate(previousDay);
        return;
      }

      fallbackTries.current = 0; // Reset falls erfolgreich

      const dataWithSignals = response.data.map((candle) => ({
        ...candle,
        signal: candle.close > 500 ? "Buy" : "",
      }));

      setCandles(dataWithSignals);
      onLoad?.(dataWithSignals);

      setChartData({
        labels: dataWithSignals.map((d) => d.time),
        datasets: [
          {
            label: `${symbol} (${interval})`,
            data: dataWithSignals.map((d) => ({ x: d.time, y: d.close })),
            borderColor: "#facc15",
            backgroundColor: "rgba(250, 204, 21, 0.2)",
            borderWidth: 2,
            pointRadius: 0,
          },
          createSignalDataset(dataWithSignals), // Nur candles übergeben!
        ],
      });

      setIsLoading(false);
    };

    loadData();
  }, [symbol, interval, date]);

  return (
    <div className="container">
      <h2 className="title">Intraday-Chart Analyse</h2>

      {/* Steuerung */}
      <div className="chart-controls">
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
                      const value = context.parsed.y;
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

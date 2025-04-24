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

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  TimeScale
);

const symbols = [{ label: "S&P 500 (SPY)", value: "SPY" }];

const intervals = ["1min", "5min", "15min", "30min", "60min"];

const fetchIntradayData = async (symbol, interval, date) => {
  const startDate = date;
  const endDate = new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const url = `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=${interval}&start_date=${startDate}&end_date=${endDate}&apikey=${
    import.meta.env.VITE_TWELVE_API_KEY
  }`;
  const res = await fetch(url);
  const data = await res.json();

  if (!data || !data.values) {
    throw new Error(
      `Fehler beim Abrufen der Daten für ${symbol}: ${
        data.message || "Unbekannter Fehler"
      }`
    );
  }

  return data.values
    .map((entry) => ({
      time: new Date(entry.datetime),
      close: parseFloat(entry.close),
      open: parseFloat(entry.open),
      high: parseFloat(entry.high),
      low: parseFloat(entry.low),
      volume: parseFloat(entry.volume),
    }))
    .reverse();
};

export default function IntradayChart({ onSelect, onLoad }) {
  const [candles, setCandles] = useState([]);
  const [symbol, setSymbol] = useState("SPY");
  const [interval, setInterval] = useState("15min");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await fetchIntradayData(symbol, interval, date);
        setCandles(data);
        onLoad?.(data);
        setChartData({
          labels: data.map((d) => d.time),
          datasets: [
            {
              label: `${symbol} (${interval})`,
              data: data.map((d) => d.close),
              borderColor: "#facc15",
              backgroundColor: "rgba(250, 204, 21, 0.2)",
              borderWidth: 2,
              pointRadius: 0,
            },
          ],
        });
      } catch (err) {
        console.error(`${symbol}-Datenfehler:`, err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [symbol, interval, date]);

  return (
    <div className="container">
      <h2 className="title">Intraday-Chart Analyse</h2>

      <div className="chart-controls">
        <div>
          <label>Symbol: </label>
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            {symbols.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Intervall: </label>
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
          <label>Datum: </label>
          <input
            type="date"
            value={date}
            max={new Date().toISOString().split("T")[0]}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <p>Lade Daten ...</p>
      ) : (
        chartData?.datasets?.length > 0 && (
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
        )
      )}
    </div>
  );
}

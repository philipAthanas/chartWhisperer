// Enthält ChartJS-Datasets für:
// – Signalpunkte mit benutzerdefinierten Icons und Farben
// – Kursverlauf (Dots + Linie)
// – Moving Averages (SMA10, SMA50, etc.)

import { Chart as ChartJS, PointElement } from "chart.js";
import { getPointStyle, getSignalColor } from "./signalStyles.js";

ChartJS.register(PointElement);

// Konstanten
const REM_IN_PIXELS = 16;
const SIGNAL_POINT_SIZE_REM = 0.5;
const SIGNAL_HOVER_SIZE_REM = 0.625;
const BUY_COLOR = "green";
const SELL_COLOR = "red";

// 🎯 Signalpunkte Dataset
export const createSignalDataset = (candles) => ({
  label: "Signale",
  data: candles
    .filter((candle) => candle.signal === "Buy" || candle.signal === "Sell")
    .map((candle) => ({
      x: candle.time,
      y: candle.close,
      signal: candle.signal,
      sources: candle.sources, // NEU: Mehrere Quellen
      open: candle.open,
      close: candle.close,
      high: candle.high,
      low: candle.low,
      rsi: candle.rsi,
    })),
  parsing: false,
  type: "scatter",
  showLine: false,

  pointStyle: (ctx) => getPointStyle(ctx.raw),
  pointBackgroundColor: (ctx) => getSignalColor(ctx.raw),
  pointBorderColor: (ctx) => getSignalColor(ctx.raw),

  pointRadius: (ctx) => {
    const point = ctx.raw;
    if (!point) return 0;
    if (point.sources?.includes("gapfade")) return 10;
    return 8;
  },
  pointHoverRadius: (ctx) => {
    const point = ctx.raw;
    if (!point) return 0;
    if (point.sources?.includes("gapfade")) return 12;
    return 10;
  },
});

// 📈 Kurslinie + kleine Punkte
export const createCourseDotsDataset = (candles, symbol, interval) => ({
  label: `${symbol} (${interval})`,
  data: candles.map((d) => ({
    x: d.time,
    y: d.close,
  })),
  borderColor: "#facc15", // Gelbe Linie
  backgroundColor: "#facc15", // Gelbe Punkte
  borderWidth: 2,
  pointRadius: 2,
  pointHoverRadius: 5,
  tension: 0.4,
  pointStyle: "circle",
  fill: false,
});

// Visualisierung von Moving Averages
export const createMovingAverageDataset = (candles, period, label) => ({
  label,
  data: candles.map((candle) => ({
    x: candle.time,
    y: candle[`sma${period}`] ?? null, // SMA Werte
  })),
  borderColor: period === 50 ? "lightblue" : "orange",
  borderWidth: 1.5,
  pointRadius: 0, // Keine Punkte
  tension: 0.3, // leichte Kurve
});

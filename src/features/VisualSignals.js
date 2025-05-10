// Enthält ChartJS-Datasets für:
// – Signalpunkte mit benutzerdefinierten Icons und Farben
// – Kursverlauf (Dots + Linie)
// – Moving Averages (SMA10, SMA50, etc.)

import { Chart as ChartJS, PointElement } from "chart.js";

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
  pointStyle: (ctx) => {
    const point = ctx.raw;
    if (!point) return false;

    // Buy-Signale
    if (point.signal === "Buy") {
      if (point.sources?.includes("smaCross")) {
        return "cross"; // ➕ Kreuz für SMA Buy
      }
      return "triangle"; // ▲ normales grünes Dreieck
    }

    // Sell-Signale
    if (point.signal === "Sell") {
      if (point.sources?.includes("smaCross")) {
        return "crossRotated"; // ➕ rotes Kreuz für SMA Sell
      }
      if (point.sources?.includes("shootingStar")) {
        return "star"; // ✶ Stern für Shooting Star
      }
      if (point.sources?.includes("hammer")) {
        return (ctx2) => {
          const {
            ctx: canvasCtx,
            x,
            y,
          } = ctx2.chart.getDatasetMeta(ctx2.datasetIndex).data[ctx2.dataIndex];
          canvasCtx.save();
          canvasCtx.translate(x, y);
          canvasCtx.rotate(Math.PI); // 180°
          canvasCtx.beginPath();
          canvasCtx.moveTo(0, -5);
          canvasCtx.lineTo(5, 5);
          canvasCtx.lineTo(-5, 5);
          canvasCtx.closePath();
          canvasCtx.fillStyle = "red";
          canvasCtx.fill();
          canvasCtx.restore();
          return false; // Zeichnung übernehmen
        };
      }
    }

    return false;
  },
  pointBackgroundColor: (ctx) => {
    const point = ctx.raw;
    if (!point) return "transparent";

    if (point.signal === "Buy") return "green";
    if (point.signal === "Sell") return "red";
    return "transparent";
  },
  pointBorderColor: (ctx) => {
    const point = ctx.raw;
    if (!point) return "transparent";

    if (point.signal === "Buy") return "green";
    if (point.signal === "Sell") return "red";
    return "transparent";
  },
  pointRadius: 8,
  pointHoverRadius: 10,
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

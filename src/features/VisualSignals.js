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
    .map((candle) =>
      candle.signal === "Buy" || candle.signal === "Sell"
        ? {
            x: candle.time,
            y: candle.close,
            signal: candle.signal,
            source: candle.source, // Hammer oder ShootingStar
            open: candle.open,
            close: candle.close,
            high: candle.high,
            low: candle.low,
            rsi: candle.rsi,
          }
        : null
    )
    .filter(Boolean),
  parsing: false,
  type: "scatter",
  showLine: false,
  pointStyle: (ctx) => {
    const point = ctx.raw;
    if (!point) return false;

    if (point.signal === "Buy") return "triangle"; // Normales Dreieck für Kaufsignal

    if (point.signal === "Sell") {
      if (point.source === "hammer") {
        return "triangleRotated"; // Umgedrehtes rotes Dreieck für negativen Hammer
      } else if (point.source === "shootingStar") {
        return "star"; // ⭐️ Roter Stern für Shooting Star
      }
    }

    return false;
  },
  pointBackgroundColor: (ctx) => {
    const point = ctx.raw;
    if (!point) return "transparent";
    return point.signal === "Buy" ? BUY_COLOR : SELL_COLOR;
  },
  pointBorderColor: (ctx) => {
    const point = ctx.raw;
    if (!point) return "transparent";
    return point.signal === "Buy" ? BUY_COLOR : SELL_COLOR;
  },
  pointRadius: SIGNAL_POINT_SIZE_REM * REM_IN_PIXELS,
  pointHoverRadius: SIGNAL_HOVER_SIZE_REM * REM_IN_PIXELS,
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

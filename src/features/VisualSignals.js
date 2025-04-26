// /features/VisualSignals.js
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
        ? { x: candle.time, y: candle.close, signal: candle.signal }
        : null
    )
    .filter(Boolean),
  parsing: false,
  type: "scatter",
  showLine: false,
  pointStyle: (ctx) => {
    const point = ctx.raw;
    if (!point) return false;

    if (point.signal === "Buy") return "triangle"; // normales Dreieck
    if (point.signal === "Sell") {
      // 👇 Custom-Sell: wir zeichnen es manuell (drehen)
      return (ctx2) => {
        const {
          ctx: canvasCtx,
          x,
          y,
        } = ctx2.chart.getDatasetMeta(ctx2.datasetIndex).data[ctx2.dataIndex];
        canvasCtx.save();
        canvasCtx.translate(x, y);
        canvasCtx.rotate(Math.PI); // 180° Drehung
        canvasCtx.beginPath();
        canvasCtx.moveTo(0, -5);
        canvasCtx.lineTo(5, 5);
        canvasCtx.lineTo(-5, 5);
        canvasCtx.closePath();
        canvasCtx.fill();
        canvasCtx.restore();
        return false;
      };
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
  borderColor: "#facc15", // gelbe Linie
  backgroundColor: "#facc15", // gelbe Punkte
  borderWidth: 2,
  pointRadius: 2, // kleine Punkte auf Linie
  pointHoverRadius: 5,
  tension: 0.4, // leichte Kurvigkeit
  pointStyle: "circle",
  fill: false,
});

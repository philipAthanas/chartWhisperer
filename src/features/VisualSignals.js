import { detectHammer } from "../utils/signals/detectHammer";

export const createSignalDataset = (candles) => ({
  label: "Signale",
  data: candles
    .map((candle) => {
      const signal = detectHammer(candle);
      if (signal === "Buy" || signal === "Sell") {
        return { x: candle.time, y: candle.close, signal };
      }
      return null;
    })
    .filter(Boolean),
  parsing: false,
  pointBackgroundColor: (ctx) => {
    const point = ctx.raw;
    if (!point) return "transparent";
    return point.signal === "Buy" ? "green" : "red";
  },
  pointBorderColor: (ctx) => {
    const point = ctx.raw;
    if (!point) return "transparent";
    return point.signal === "Buy" ? "green" : "red";
  },
  pointStyle: (ctx) => {
    const point = ctx.raw;
    if (!point) return "circle"; // falls kein Signal
    return point.signal === "Buy" ? "triangle" : "triangleRotated";
  },
  pointRotation: (ctx) => {
    const point = ctx.raw;
    if (!point) return 0;
    return point.signal === "Buy" ? 0 : 180;
  },
  pointRadius: 6,
  type: "scatter",
  showLine: false,
});

export const createCourseDotsDataset = (candles, symbol, interval) => ({
  label: `${symbol} (${interval})`,
  data: candles.map((d) => ({
    x: d.time,
    y: d.close,
  })),
  borderColor: "#facc15", // gelbe Linie
  backgroundColor: "#facc15", // gelbe Punkte
  borderWidth: 2,
  pointRadius: 2, // kleine Punkte
  pointHoverRadius: 5, // etwas größer beim Hover
  tension: 0.4, // leichte Kurvigkeit
  pointStyle: "circle", // Punkte als Kreise
  fill: false, // keine Fläche unter der Linie
});

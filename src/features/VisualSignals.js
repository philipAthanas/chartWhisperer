// /features/VisualSignals.js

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
  pointRadius: 6,
  type: "scatter",
  showLine: false,
});

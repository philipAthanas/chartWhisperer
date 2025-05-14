// createCourseDotsDataset.js
// Erstellt die Kurslinie (Close-Werte) als ChartJS-Dataset – wird in BasicChart.jsx für die visuelle Darstellung verwendet.

export function createCourseDotsDataset(candles, symbol, interval) {
  return {
    label: `${symbol} (${interval})`,
    data: candles.map((d) => ({
      x: d.time,
      y: d.close,
    })),
    borderColor: "#facc15",
    backgroundColor: "#facc15",
    borderWidth: 2,
    pointRadius: 2,
    pointHoverRadius: 5,
    tension: 0.4,
    pointStyle: "circle",
    fill: false,

    pointBackgroundColor: (ctx) => {
      const point = ctx.raw;
      if (!point) return "#facc15";
      return point.isSynthetic ? "gray" : "#facc15";
    },
  };
}

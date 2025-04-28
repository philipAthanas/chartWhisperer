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
  };
}

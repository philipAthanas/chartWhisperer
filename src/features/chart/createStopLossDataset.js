// Erzeugt ein ChartJS-Dataset zur Visualisierung von Stop-Loss-Levels bei analysierten Kerzen.

export function createStopLossDataset(analyzedCandles) {
  const stopPoints = analyzedCandles
    .filter((c) => c.stopLossPrice)
    .map((c) => ({
      x: c.time,
      y: c.stopLossPrice,
    }));

  return {
    label: "StopLoss",
    data: stopPoints,
    pointRadius: 4,
    pointStyle: "rectRotated",
    backgroundColor: "#f87171", // rot
    borderWidth: 0,
    showLine: false,
    order: 4,
  };
}

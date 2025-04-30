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
    pointStyle: "triangle",
    backgroundColor: "#f87171", // rot
    borderWidth: 0,
    showLine: false,
    order: 4,
  };
}

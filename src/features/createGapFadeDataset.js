// /features/createGapFadeDataset.js
// Visualisiert Gap-Fade-Strategie: Entry, Stop, Target, Gap-Zone

/**
 * @param {Array} candles - Liste analysierter Candles (mit signal & reason)
 * @returns {Array} - Datasets für ChartJS
 */
export function createGapFadeDataset(candles) {
  const entryMarkers = [];
  const stopLines = [];
  const targetLines = [];
  const gapZones = [];

  candles.forEach((candle) => {
    if (candle.signal !== "Buy" && candle.signal !== "Sell") return;
    if (!candle.sources?.includes("gapfadev1")) return; // nur gapfade-Signale
    const { time } = candle;
    const reason = candle.reason ?? {};

    // 📍 Entry Marker
    entryMarkers.push({
      x: time,
      y: candle.close,
      backgroundColor: candle.signal === "Buy" ? "#4ade80" : "#f87171",
      radius: 5,
    });

    // 🔻 Stop-Loss-Linie
    stopLines.push({
      x: time,
      y: reason.stopLoss ?? null,
    });

    // 🔺 Target-Linie
    targetLines.push({
      x: time,
      y: reason.target ?? null,
    });

    // 📦 Gap-Zone (nur einmal pro Tag sinnvoll)
    if (reason.gapPercent && reason.entryCandle) {
      const gapTop = Math.max(
        reason.entryCandle.open,
        reason.entryCandle.prevClose
      );
      const gapBottom = Math.min(
        reason.entryCandle.open,
        reason.entryCandle.prevClose
      );

      gapZones.push({
        x: time,
        y: [gapTop, gapBottom],
      });
    }
  });

  return [
    {
      label: "Entry-Punkte (Gap-Fade)",
      type: "scatter",
      data: entryMarkers,
      pointStyle: "circle",
      showLine: false,
      borderWidth: 0,
    },
    {
      label: "Stop-Loss",
      type: "scatter",
      data: stopLines,
      borderColor: "#f87171",
      pointStyle: "line",
      radius: 0,
      borderDash: [4, 2],
      showLine: true,
    },
    {
      label: "Target",
      type: "scatter",
      data: targetLines,
      borderColor: "#4ade80",
      pointStyle: "line",
      radius: 0,
      borderDash: [4, 2],
      showLine: true,
    },
    {
      label: "Gap-Zone",
      type: "bar",
      data: gapZones.map((zone) => ({
        x: zone.x,
        y: zone.y[0] - zone.y[1],
        base: zone.y[1],
      })),
      backgroundColor: "rgba(251, 191, 36, 0.2)", // gelblich transparent
      barPercentage: 1.0,
      categoryPercentage: 1.0,
    },
  ];
}

/**

// Debug-Dataset für ChartJS – visualisiert SMA-Cross-Signale (Buy/Sell) zur besseren Analyse und Verifikation.
Einsatz zB in BasicChart.jsx nur bei aktivem Debug-Modus sinnvoll.
Kann optional über debugConfig.enableChartDebug gesteuert werden.
 * Erstellt ein Debug-Dataset für erkannte SMA Cross-Signale.
 * @param {Array} candles - Kerzen mit Signalen.
 * @returns {Object} - ChartJS Dataset zum Testen von SMA Cross Events.
 */
export function createSmaCrossDebugDataset(candles) {
  return {
    label: "SMA Cross Debug",
    data: candles
      .filter((candle) => candle.sources?.includes("smacrosswithrsi"))
      .map((candle) => ({
        x: candle.time,
        y: candle.close,
        type: candle.signal, // "Buy" oder "Sell"
      })),
    parsing: false,
    type: "scatter",
    showLine: false,
    pointStyle: (ctx) => {
      const point = ctx.raw;
      if (!point) return "circle";
      return point.type === "Buy" ? "triangle" : "rect";
    },
    backgroundColor: (ctx) => {
      const point = ctx.raw;
      if (!point) return "transparent";
      return point.signal === "Buy" ? "#38bdf8" : "#fb923c"; // Blau für Buy, Orange für Sell
    },
    borderColor: "transparent",
    pointRadius: 8,
    pointHoverRadius: 10,
  };
}

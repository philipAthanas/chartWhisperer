import { signalIcons } from "@/constants/signalIcons";

/**
 * Erstellt das Dataset für ChartJS Signale mit Icons und Farb-Logik.
 * @param {Array} candles - Die analysierten Kerzen.
 * @param {Array} activeStrategies - Liste aktiver Strategien.
 * @returns {Object} ChartJS Dataset
 */
export function createSignalDataset(candles, activeStrategies) {
  return {
    label: "Signale",
    data: candles
      .filter((candle) => {
        if (candle.signal === "Hold") return false;
        if (!Array.isArray(candle.sources)) return false;

        const normalizedSources = candle.sources.map((s) =>
          s.toLowerCase().replace(/\s+/g, "")
        );

        return normalizedSources.some((source) =>
          activeStrategies.includes(source)
        );
      })
      .map((candle) => ({
        x: candle.time,
        y: candle.close,
        signal: candle.signal,
        sources: candle.sources,
        open: candle.open,
        close: candle.close,
        high: candle.high,
        low: candle.low,
        rsi: candle.rsi,
      })),
    parsing: false,
    type: "scatter",
    showLine: false,

    pointStyle: (ctx) => {
      const point = ctx.raw;
      if (!point) return "circle";

      const normalizedSources = (point.sources || []).map((s) =>
        s.toLowerCase().replace(/\s+/g, "")
      );

      // Priorität: Shooting Star > SMA Cross > Hammer > Default
      if (point.signal === "Buy") {
        if (normalizedSources.some((s) => s.includes("smacross")))
          return signalIcons.smaCrossBuy;
        if (normalizedSources.some((s) => s.includes("hammer")))
          return signalIcons.hammerBuy;
        return signalIcons.buy;
      }

      if (point.signal === "Sell") {
        if (normalizedSources.some((s) => s.includes("shootingstar")))
          return "star"; // Chart.js Standard Sternsymbol
        if (normalizedSources.some((s) => s.includes("smacross")))
          return signalIcons.smaCrossSell;
        if (normalizedSources.some((s) => s.includes("hammer")))
          return signalIcons.hammerSell;
        return signalIcons.sell;
      }

      return "circle";
    },

    pointBackgroundColor: (ctx) => {
      const point = ctx.raw;
      if (!point) return "transparent";

      const normalizedSources = (point.sources || []).map((s) =>
        s.toLowerCase().replace(/\s+/g, "")
      );

      // Gleiche Priorität wie bei pointStyle
      if (point.signal === "Buy") {
        if (normalizedSources.some((s) => s.includes("smacross")))
          return "#38bdf8"; // Hellblau
        if (normalizedSources.some((s) => s.includes("hammer")))
          return "#22c55e"; // Grün
        return "#22c55e"; // Standard Buy Grün
      }

      if (point.signal === "Sell") {
        if (normalizedSources.some((s) => s.includes("shootingstar")))
          return "#d946ef"; // Lila Shooting Star
        if (normalizedSources.some((s) => s.includes("smacross")))
          return "#fb923c"; // Orange SMA Sell
        if (normalizedSources.some((s) => s.includes("hammer")))
          return "#ef4444"; // Rot Hammer Sell
        return "#ef4444"; // Standard Sell Rot
      }

      return "transparent";
    },

    pointBorderColor: "transparent",
    pointRadius: 12,
    pointHoverRadius: 14,
  };
}

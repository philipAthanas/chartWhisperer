import { signalIcons } from "@/constants/signalIcons";
// import { createStarIcon } from "@/utils/icons/createStarIcon";
/**
 * Erstellt das Dataset für ChartJS Signale mit Icons und Farb-Logik.
 * @param {Array} candles - Die analysierten Kerzen.
 * @param {Array} activeStrategies - Liste aktiver Strategien.
 * @returns {Object} ChartJS Dataset
 */
// 📂 /src/features/createSignalDataset.js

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
        const normalizedStrategies = activeStrategies.map((s) =>
          s.toLowerCase().replace(/\s+/g, "")
        );

        return normalizedSources.some((source) =>
          normalizedStrategies.includes(source)
        );
      })
      .map((candle) => {
        console.log("🛠️ Building Point:", {
          signal: candle.signal,
          sources: candle.sources,
          time: candle.time,
        });
        return {
          x: candle.time,
          y: candle.close,
          signal: candle.signal,
          sources: candle.sources,
          open: candle.open,
          close: candle.close,
          high: candle.high,
          low: candle.low,
          rsi: candle.rsi,
        };
      }),
    parsing: false,
    type: "scatter",
    showLine: false,

    pointStyle: (ctx) => {
      const point = ctx.raw;
      if (!point) return "circle";

      const normalizedSources = (point.sources || []).map((s) =>
        s.toLowerCase().replace(/\s+/g, "")
      );

      if (point.signal === "Buy") {
        if (normalizedSources.some((s) => s.includes("smacross")))
          return signalIcons.smaCrossBuy;
        if (normalizedSources.some((s) => s.includes("hammer")))
          return signalIcons.hammerBuy;
        return signalIcons.buy;
      }

      console.log("🎯 pointStyle called:", {
        normalizedSources,
        signal: point.signal,
      });

      if (point.signal === "Sell") {
        if (normalizedSources.some((s) => s.includes("shootingstar"))) {
          return signalIcons.shootingStar;
        }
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

      if (point.signal === "Buy") {
        if (normalizedSources.some((s) => s.includes("smacross")))
          return "#38bdf8"; // Hellblau
        if (normalizedSources.some((s) => s.includes("hammer")))
          return "#22c55e"; // Grün
        return "#22c55e"; // Standard Buy
      }

      if (point.signal === "Sell") {
        if (normalizedSources.some((s) => s.includes("shootingstar"))) {
          return signalIcons.shootingStar;
        }
        if (normalizedSources.some((s) => s.includes("smacross")))
          return "#fb923c"; // Orange SMA Sell
        if (normalizedSources.some((s) => s.includes("hammer")))
          return "#ef4444"; // Rot Hammer Sell
        return "#ef4444"; // Standard Sell
      }

      return "transparent";
    },

    pointBorderColor: "red",
    pointRadius: 12,
    pointHoverRadius: 14,
  };
}

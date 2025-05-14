// createSignalDataset.js
// Erstellt ein ChartJS-Dataset für Signalpunkte inkl. Icons & Farben – verwendet in BasicChart.jsx für visuelle Strategiemarker.

import { signalIcons } from "../../constants/signalIcons.js";

/**
 * Erstellt das Dataset für ChartJS Signale mit Icons und Farb-Logik.
 * @param {Array} candles - Die analysierten Kerzen.
 * @param {Array} activeStrategies - Liste aktiver Strategien.
 * @returns {Object} ChartJS Dataset
 */
export function createSignalDataset(candles, activeStrategies) {
  const filteredCandles = candles.filter((candle) => {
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
  });

  console.log("[SignalDataset] Filtered Candles:", filteredCandles);

  return {
    label: "Signale",
    data: filteredCandles.map((candle) => {
      let yAdjusted = candle.close;

      if (candle.signal === "Buy") {
        yAdjusted += candle.close * 0.0002;
      } else if (candle.signal === "Sell") {
        yAdjusted -= candle.close * 0.0002;
      }

      return {
        x: candle.time,
        y: yAdjusted,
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
    borderColor: "transparent",
    pointStyle: (ctx) => {
      const point = ctx.raw;
      if (!point) return "circle";

      const normalizedSources = (point.sources || []).map((s) =>
        s.toLowerCase().replace(/\s+/g, "")
      );

      if (point.signal === "Buy") {
        if (normalizedSources.some((s) => s.includes("gapfade")))
          return "triangle";
        if (normalizedSources.some((s) => s.includes("smacross")))
          return signalIcons.smaCrossBuy;
        if (normalizedSources.some((s) => s.includes("hammer")))
          return signalIcons.hammerBuy;
        return signalIcons.buy;
      }

      if (point.signal === "Sell") {
        if (normalizedSources.some((s) => s.includes("gapfade")))
          return "rectRotated";
        if (normalizedSources.some((s) => s.includes("shootingstar")))
          return signalIcons.shootingStar;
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

      if (normalizedSources.some((s) => s.includes("shootingstar"))) {
        return "transparent"; // ⭐ Keine Überlagerung bei SVG
      }

      // 🟢 BUY-Signale
      if (point.signal === "Buy") {
        if (normalizedSources.some((s) => s.includes("smacross")))
          return "#38bdf8"; // Hellblau SMA Buy
        if (normalizedSources.some((s) => s.includes("hammer")))
          return "#22c55e"; // Grün Hammer Buy
        if (normalizedSources.includes("gapfade")) {
          return point.signal === "Buy" ? "#0ea5e9" : "#f43f5e"; // Hellblau / Rot
        }
        return "#22c55e"; // Standard Buy
      }

      // 🔴 SELL-Signale
      if (point.signal === "Sell") {
        if (normalizedSources.some((s) => s.includes("smacross")))
          return "#fb923c"; // Orange SMA Sell
        if (normalizedSources.some((s) => s.includes("hammer")))
          return "#ef4444"; // Rot Hammer Sell
        return "#ef4444"; // Standard Sell
      }

      return "transparent";
    },

    pointBorderColor: (ctx) => {
      const point = ctx.raw;
      if (!point) return "transparent";

      const normalizedSources = (point.sources || []).map((s) =>
        s.toLowerCase().replace(/\s+/g, "")
      );

      if (normalizedSources.some((s) => s.includes("shootingstar"))) {
        return "transparent"; // ⭐ Kein Rand ums SVG
      }

      return "transparent"; // Alle anderen ebenfalls
    },

    pointRadius: (ctx) => {
      const sources = ctx.raw?.sources ?? [];
      return sources.includes("gapfade") ? 14 : 12;
    },
    pointHoverRadius: 14,
  };
}

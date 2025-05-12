// createSignalDataset.js
// Erstellt ein ChartJS-Dataset für Signalpunkte inkl. Icons & Farben – verwendet in BasicChart.jsx für visuelle Strategiemarker.

import { signalIcons } from "@/config/visualConfig/signalIcons.js";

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
        const normalizedStrategies = activeStrategies.map((s) =>
          s.toLowerCase().replace(/\s+/g, "")
        );

        return normalizedSources.some((source) =>
          normalizedStrategies.includes(source)
        );
      })
      .map((candle) => {
        let yAdjusted = candle.close;

        if (candle.signal === "Buy") {
          yAdjusted += candle.close * 0.0002; // +0.2% nach oben
        } else if (candle.signal === "Sell") {
          yAdjusted -= candle.close * 0.0002; // -0.2% nach unten
        }

        return {
          x: candle.time,
          y: yAdjusted, // 👈 Versetzter Wert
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
    backgroundColor: "transparent", // ✅ wichtig für SVG!
    borderColor: "transparent", // ✅ wichtig für SVG!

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

      if (point.signal === "Sell") {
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

      if (point.signal === "Buy") {
        if (normalizedSources.some((s) => s.includes("smacross")))
          return "#38bdf8"; // Hellblau SMA Buy
        if (normalizedSources.some((s) => s.includes("hammer")))
          return "#22c55e"; // Grün Hammer Buy
        return "#22c55e"; // Standard Buy
      }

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

    pointRadius: 12,
    pointHoverRadius: 14,
  };
}

import { signalIcons } from "@/constants/signalIcons.js";
import {
  getSignalTooltipLabel,
  getSignalTooltipTitle,
} from "./signalTooltips.js";
import { getHighestPrioritySource } from "./signalStyles.js";
/**
 * Erstellt ein ChartJS-Dataset für Buy/Sell Signale mit Icons und Farben.
 */

export function signalDatasetForBuySell(candles, activeSignalMarkers = []) {
  const strategySet = new Set(
    activeSignalMarkers.map((s) => s.toLowerCase().replace(/\s+/g, ""))
  );

  const filtered = candles.filter((c) => {
    if (c.signal === "Hold") return false;
    if (!Array.isArray(c.sources)) return false;

    const sources = c.sources.map((s) => s.toLowerCase().replace(/\s+/g, ""));

    return sources.some((s) => strategySet.has(s));
  });

  // console.log("[BuySell] Visualisiere:", filtered);
  return {
    label: "Signale",
    data: filtered.map((c) => ({
      x: c.time,
      y: c.signal === "Buy" ? c.close * 1.0002 : c.close * 0.9998,
      signal: c.signal,
      sources: c.sources,
      reason: c.reason,
    })),
    parsing: false,
    type: "scatter",
    showLine: false,
    pointStyle: (ctx) => {
      const raw = ctx.raw;
      const direction = raw?.signal?.toLowerCase(); // "buy" | "sell"

      const selectedSource = getHighestPrioritySource(raw.sources);
      const iconKey = `${selectedSource}-${direction}`;

      return (
        signalIcons[iconKey] ||
        signalIcons[selectedSource] ||
        signalIcons[direction] ||
        "circle"
      );
    },
    pointBackgroundColor: (ctx) =>
      ctx.raw.signal === "Buy" ? "#22c55e" : "#ef4444",
    pointRadius: 12,
    pointHoverRadius: 14,
    tooltip: {
      callbacks: {
        label: getSignalTooltipLabel,
        footer: getSignalTooltipTitle,
      },
    },
  };
}

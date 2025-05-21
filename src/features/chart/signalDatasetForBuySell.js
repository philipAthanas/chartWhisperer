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
    data: filtered
      .filter((c, i) => {
        const valid = c?.time && c?.close && c?.signal;
        if (!valid) {
          console.warn(
            "⚠️ Ungültiger Candle-Datensatz in filtered.map:",
            c,
            "Index:",
            i
          );
        }
        return valid;
      })
      .map((c) => ({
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

      if (!direction) return "circle"; // 🛡️ Fallback

      const selectedSource = Array.isArray(raw.sources)
        ? getHighestPrioritySource(raw.sources)
        : direction;

      const iconKey = `${selectedSource}-${direction}`;

      return (
        signalIcons[iconKey] ||
        signalIcons[selectedSource] ||
        signalIcons[direction] ||
        "circle"
      );
    },
    pointBackgroundColor: (ctx) => {
      if (!ctx?.raw || !ctx.raw.signal) {
        console.warn("⚠️ Chartpunkt undefiniert:", ctx);
        return "gray";
      }
      const signal = ctx.raw.signal;
      return signal === "Buy"
        ? "#22c55e"
        : signal === "Sell"
        ? "#ef4444"
        : "gray";
    },
    pointRadius: (ctx) => (ctx?.raw?.signal ? 12 : 0),
    pointHoverRadius: (ctx) => (ctx?.raw?.signal ? 14 : 0),
    tooltip: {
      callbacks: {
        label: getSignalTooltipLabel,
        footer: getSignalTooltipTitle,
      },
    },
  };
}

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
      .map((c) => {
        const close = Number(c.close);
        if (isNaN(close)) {
          console.warn("⚠️ Ungültiger close-Wert für Candle:", c);
          return null;
        }
        return {
          x: c.time,
          // y: c.signal === "Buy" ? close * 1.0001 : close * 0.9999,
          y: c.signal === "Buy" ? c.high + 0.1 : c.low - 0.1,
          signal: c.signal,
          sources: c.sources,
          reason: c.reason,
        };
      })
      .filter(Boolean),
    parsing: false,
    type: "scatter",
    showLine: false,
    pointStyle: (ctx) => {
      const raw = ctx?.raw;
      if (!raw || !raw.signal) {
        return "circle"; // 🛡️ fallback
      }

      const direction = raw.signal.toLowerCase();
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
      const raw = ctx?.raw;
      if (!raw || !raw.signal) {
        return "gray"; // 🛡️ fallback
      }

      return raw.signal === "Buy" ? "#22c55e" : "#ef4444";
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

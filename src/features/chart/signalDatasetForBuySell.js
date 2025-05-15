import { signalIcons } from "@/constants/signalIcons.js";
import { getSignalTooltipLabel } from "./signalTooltips.js";
import { getSignalTooltipTitle } from "./signalTooltips.js";
/**
 * Erstellt ein ChartJS-Dataset für Buy/Sell Signale mit Icons und Farben.
 */

export function signalDatasetForBuySell(candles, activeStrategies = []) {
  const strategySet = new Set(
    activeStrategies.map((s) => s.toLowerCase().replace(/\s+/g, ""))
  );

  const filtered = candles.filter((c) => {
    if (c.signal === "Hold") return false;
    if (!Array.isArray(c.sources)) return false;

    const sources = c.sources.map((s) => s.toLowerCase().replace(/\s+/g, ""));

    return sources.some((s) => strategySet.has(s));
  });

  console.log("[BuySell] Visualisiere:", filtered);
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
      const s = ctx.raw?.sources?.join(",") ?? "";
      const { signal } = ctx.raw;

      if (signal === "Buy") {
        if (s.includes("gapfade")) return signalIcons.buy;
        if (s.includes("hammer")) return signalIcons.hammerBuy;
        if (s.includes("smacross")) return signalIcons.smaCrossBuy;
        return signalIcons.buy;
      }

      if (signal === "Sell") {
        if (s.includes("gapfade")) return signalIcons.sell;
        if (s.includes("shootingstar")) return signalIcons.shootingStar;
        if (s.includes("hammer")) return signalIcons.hammerSell;
        if (s.includes("smacross")) return signalIcons.smaCrossSell;
        return signalIcons.sell;
      }

      return "circle";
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

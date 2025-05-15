import { getSignalColor } from "../chart/signalStyles.js";
import { signalIcons } from "@/constants/signalIcons.js";
/**
 * Erstellt ein ChartJS-Dataset für einfache technische Signale (z.B. hammer, doji).
 * Diese sind vom Typ "Hold", zeigen aber strategierelevante Muster.
 */

const SIMPLE_SIGNALS = [
  "hammer",
  "hammerplusrsi",
  "shootingstar",
  "doji",
  "morningstar",
  "eveningstar",
  // ...weitere später
];

export function signalDatasetForSimpleSignals(candles) {
  const strategySet = new Set(
    SIMPLE_SIGNALS.map((s) => s.toLowerCase().replace(/\s+/g, ""))
  );

  const filtered = candles.filter((candle) => {
    if (candle.signal !== "Hold") return false;
    if (!Array.isArray(candle.sources)) return false;

    const sources = candle.sources.map((s) =>
      s.toLowerCase().replace(/\s+/g, "")
    );

    return sources.some((s) => strategySet.has(s));
  });

  console.log("[SimpleSignals] Visualisiere folgende Kerzen:", filtered);

  return {
    label: "Signalmarker",
    data: filtered.map((c) => ({
      x: c.time,
      y: c.close,
      sources: c.sources,
    })),
    type: "scatter",
    showLine: false,
    pointRadius: 6,
    pointHoverRadius: 8,
    pointStyle: (ctx) => {
      const sources = (ctx.raw?.sources ?? [])
        .map((x) => x.toLowerCase().replace(/\s+/g, ""))
        .join(",");

      if (sources.includes("hammerplusrsi") || sources.includes("hammer"))
        return signalIcons.hammerBuy;
      if (sources.includes("shootingstar")) return signalIcons.shootingStar;

      return "circle";
    },
    pointBackgroundColor: (ctx) => getSignalColor(ctx.raw),
    pointBorderColor: "#333",
  };
}

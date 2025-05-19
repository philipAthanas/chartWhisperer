import { getSignalColor } from "../chart/signalStyles.js";
import { signalIcons } from "@/constants/signalIcons.js";
import { getHighestPrioritySource, SIGNAL_PRIORITY } from "./signalStyles.js";
/**
 * Erstellt ein ChartJS-Dataset für einfache technische Signale (z.B. hammer, doji, shooting star).
 */
const SIMPLE_SIGNALS = [
  "hammer",
  "hammerplusrsi",
  "shootingstar",
  "doji",
  "morningstar",
  "eveningstar",
];

export function signalDatasetForSimpleSignals(candles) {
  const strategySet = new Set(
    SIMPLE_SIGNALS.map((s) => s.toLowerCase().replace(/\s+/g, ""))
  );

  const filtered = candles.filter((candle) => {
    if (!Array.isArray(candle.sources)) return false;
    return candle.sources.some((s) => strategySet.has(s.toLowerCase()));
  });

  // console.log("[SimpleSignals] Visualisiere folgende Kerzen:", filtered);

  return {
    label: "Signalmarker",
    data: filtered.map((c) => {
      const price = c.close;
      const offset = price * 0.015; // 0.5 % über dem Close

      return {
        x: c.time,
        y: c.signal === "Sell" ? price - offset : price + offset, // oben für Buy, unten für Sell
        signal: c.signal,
        sources: c.sources,
        reason: c.reason,
        originalY: price, // optional für Tooltip
      };
    }),
    type: "scatter",
    showLine: false,
    pointRadius: 8,
    pointHoverRadius: 12,
    pointStyle: (ctx) => {
      const raw = ctx.raw;
      const sources = (raw?.sources ?? []).map((x) =>
        x.toLowerCase().replace(/\s+/g, "")
      );
      const signalType = raw?.signal?.toLowerCase(); // buy / sell / hold

      // Wähle ersten gültigen einfachen Signalnamen
      const matchedSignal = getHighestPrioritySource(sources);
      if (!matchedSignal || !signalType) return "circle";

      const iconKey = `${matchedSignal}-${signalType}`;
      return signalIcons[iconKey] || signalIcons[matchedSignal] || "circle";
    },
    pointBackgroundColor: (ctx) => getSignalColor(ctx.raw),
    pointBorderColor: "#333",
  };
}

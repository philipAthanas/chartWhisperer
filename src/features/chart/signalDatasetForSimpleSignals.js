import { getPointStyle, getSignalColor } from "../chart/signalStyles.js";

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
  // ...füge weitere hinzu, falls du sie später ergänzt
];

export function signalDatasetForSimpleSignals(candles) {
  console.log("[BuySell] Alle Candles:", candles);
  const strategySet = new Set(SIMPLE_SIGNALS);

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
    pointStyle: (ctx) => getPointStyle(ctx.raw),
    pointBackgroundColor: (ctx) => getSignalColor(ctx.raw),
    pointBorderColor: "#333",
  };
}

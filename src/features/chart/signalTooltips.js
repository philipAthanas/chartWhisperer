import { getHighestPrioritySource } from "./signalStyles.js";

export function getSignalTooltipLabel(point, value) {
  if (!point || !point.signal) return "";

  const label = point.signal === "Buy" ? "🟢 Kaufsignal" : "🔴 Verkaufssignal";
  const source = getHighestPrioritySource(point.sources)?.toLowerCase();

  const strategyLabelMap = {
    // gapfade: "Gap Fade",
    hammer: "Hammer",
    shootingStar: "Shooting Star",
    smaCross: "SMA Cross",
    hammerplusrsi: "Hammer + RSI",
  };

  const strategy = source
    ? `Signal: ${strategyLabelMap[source] ?? source}`
    : "";

  const lines = [label, `Kurs: ${value.toFixed(2)} $`, strategy];

  // Spezialfall: GAP FADE
  // if (source === "gapfade") {
  //   const reason = point.reason ?? {};
  //   if (reason.gapPercent != null) lines.push(`Gap: ${reason.gapPercent}%`);
  //   if (reason.rsi2 != null) lines.push(`RSI: ${reason.rsi2}`);
  //   if (reason.pattern) lines.push(`Pattern: ${reason.pattern}`);
  // }

  return lines.filter(Boolean);
}

export function getSignalTooltipTitle(date) {
  return new Date(date).toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

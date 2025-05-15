export function getPointStyle(point) {
  if (!point || !point.signal) return "circle";

  const sources = point.sources ?? [];

  if (point.signal === "Buy") {
    if (sources.includes("smacross")) return "cross";
    if (sources.includes("hammer")) return "triangle";
    return "triangle";
  }

  if (point.signal === "Sell") {
    if (sources.includes("smacross")) return "crossRotated";
    if (sources.includes("shootingstar")) return "star";
    if (sources.includes("gapfade")) return "rectRounded";
    if (sources.includes("hammer")) return "rectRotated";
  }

  return "circle";
}

export function getSignalColor(point) {
  if (!point) return "transparent";

  const sources = point.sources ?? [];

  const colorMap = {
    gapfade: "red",
    smacross: "blue",
    hammer: "orange",
    shootingstar: "purple",
    hammerplusrsi: "pink",
  };

  for (const source of sources) {
    const normalized = source.toLowerCase().replace(/\s+/g, "");
    if (colorMap[normalized]) return colorMap[normalized];
  }

  return point.signal === "Buy" ? "green" : "red";
}

export const SIGNAL_PRIORITY = [
  "shootingstar",
  "hammerplusrsi",
  "hammer",
  "doji",
  "morningstar",
  "eveningstar",
];

export function getHighestPrioritySource(sources = []) {
  const normalized = sources.map((s) => s.toLowerCase().replace(/\s+/g, ""));
  for (const key of SIGNAL_PRIORITY) {
    if (normalized.includes(key)) return key;
  }
  return normalized[0]; // fallback
}

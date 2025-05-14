// 🔍 getLastAvailableDate.js
// Ermittelt das zuletzt verfügbare Datum aus Candle-Daten (mock oder API)

import dayjs from "dayjs";

export function getLastAvailableDate(candles) {
  if (!Array.isArray(candles)) return null;

  const dates = candles
    .map((c) => (c?.time ? dayjs(c.time).format("YYYY-MM-DD") : null))
    .filter(Boolean)
    .sort();

  return dates.at(-1) ?? null;
}

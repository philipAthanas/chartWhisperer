// 📅 Gruppiert Trades nach Monat basierend auf ihrem Timestamp.
// Wird für Monatsauswertungen wie durchschnittlicher Gewinn verwendet.

import dayjs from "dayjs";

export function groupTradesByMonth(trades) {
  const groups = {};

  trades.forEach((t) => {
    const time = t.timestamp || t.time;
    if (!time || !dayjs(time).isValid()) {
      console.warn("⚠️ Ungültiger Timestamp übersprungen:", t);
      return;
    }

    const key = dayjs(t.timestamp).format("YYYY-MM");

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(t);
  });

  return groups;
}

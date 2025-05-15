// 📅 Gruppiert Trades nach Monat basierend auf ihrem Timestamp.
// Wird für Monatsauswertungen wie durchschnittlicher Gewinn verwendet.

import dayjs from "dayjs";
import { getTradeTime } from "@/utils/getTradeTime";

export function groupTradesByMonth(trades) {
  const groups = {};

  trades.forEach((t) => {
    const time = getTradeTime(t);
    if (!time || !dayjs(time).isValid()) {
      console.warn("⚠️ Ungültiger Timestamp übersprungen:", t);
      return;
    }

    const key = dayjs(time).format("YYYY-MM");

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(t);
  });

  return groups;
}

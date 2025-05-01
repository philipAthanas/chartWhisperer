import dayjs from "dayjs";

export function groupTradesByMonth(trades) {
  const groups = {};

  trades.forEach((t) => {
    if (!t.timestamp || !dayjs(t.timestamp).isValid()) {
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

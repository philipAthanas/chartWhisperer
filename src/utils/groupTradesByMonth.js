export function groupTradesByMonth(trades) {
  const map = {};

  trades.forEach((trade) => {
    if (trade.status !== "closed") return;

    const monthKey = new Date(trade.exitTime).toISOString().slice(0, 7);

    if (!map[monthKey]) {
      map[monthKey] = [];
    }

    map[monthKey].push(trade);
  });

  return map;
}

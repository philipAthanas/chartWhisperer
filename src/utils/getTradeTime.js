export function getTradeTime(trade) {
  const rawTime = trade.time || trade.entryTime || trade.timestamp;
  if (!rawTime) return null;

  // Format absichern
  return typeof rawTime === "string"
    ? rawTime
    : new Date(rawTime).toISOString();
}

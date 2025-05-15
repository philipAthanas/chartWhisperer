export function getTradeTime(t) {
  return t.time || t.timestamp || t.exitTime || null;
}

export function groupCandlesByDate(candles) {
  return candles.reduce((acc, candle) => {
    const dateStr = new Date(candle.time).toISOString().split("T")[0];
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(candle);
    return acc;
  }, {});
}

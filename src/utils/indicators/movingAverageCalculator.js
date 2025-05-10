// Berechnet einfache gleitende Durchschnitte (SMA) für eine Liste von Schlusskursen.
// Zusätzlich: Erstellt ein ChartJS-kompatibles Dataset zur Darstellung von SMA-Linien.

export const calculateSMA = (closes, period) => {
  const sma = [];

  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) {
      sma.push(null); // Noch nicht genug Daten
    } else {
      const slice = closes.slice(i - period + 1, i + 1);
      const average = slice.reduce((sum, val) => sum + val, 0) / period;
      sma.push(average);
    }
  }

  return sma;
};

export const createMovingAverageDataset = (candles, period, label) => ({
  label,
  data: candles.map((candle) => ({
    x: candle.time,
    y: candle[`sma${period}`],
  })),
  type: "line",
  borderWidth: 1.5,
  borderColor: period === 50 ? "#3b82f6" : "#ef4444", // Blau für SMA50, Rot für SMA200
  pointRadius: 0,
  tension: 0.4,
});

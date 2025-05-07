export const mockIntradayData = [
  {
    time: "2025-05-06T15:55:00",
    open: 100,
    high: 101,
    low: 99.5,
    close: 100.5,
    rsi2: 50,
  },
  {
    time: "2025-05-07T09:30:00",
    open: 101.5,
    high: 102,
    low: 101,
    close: 101.2,
    rsi2: 88, // RSI > 85 → überkauft
  },
  {
    time: "2025-05-07T09:35:00",
    open: 101.2,
    high: 101.3,
    low: 100.6,
    close: 100.8,
    rsi2: 82, // RSI immer noch hoch → bestätigt Umkehr
  },
];

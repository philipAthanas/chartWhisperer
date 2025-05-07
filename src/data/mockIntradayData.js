export const mockIntradayData = [
  {
    time: "2025-05-06T15:55:00",
    open: 100,
    high: 101,
    low: 99.5,
    close: 100,
  }, // Vortag
  {
    time: "2025-05-07T09:30:00",
    open: 101, // vorher: 100 (macht Gap ~1%)
    high: 103,
    low: 99,
    close: 103,
    rsi2: 88, // füge das testweise hinzu, falls du inline arbeitest
  },
  {
    time: "2025-05-07T09:35:00",
    open: 103,
    high: 103.5,
    low: 102,
    close: 102.8,
  },
];

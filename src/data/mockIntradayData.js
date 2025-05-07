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
    open: 100,
    high: 103,
    low: 99,
    close: 103, // starker Anstieg → erzeugt hohen RSI
  },
  {
    time: "2025-05-07T09:35:00",
    open: 103,
    high: 103.5,
    low: 102,
    close: 102.8,
  },
];

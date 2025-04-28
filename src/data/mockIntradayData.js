// 📂 /src/data/mockIntradayData.js

export const mockIntradayData = [
  // 📅 Weiter geht's wieder Montag
  // --- Montag: Hammer Buy ---
  {
    datetime: "2025-04-21T10:00:00",
    open: 500,
    high: 502,
    low: 495,
    close: 501,
    volume: 1000000,
  },
  {
    datetime: "2025-04-21T10:30:00",
    open: 501,
    high: 503,
    low: 500,
    close: 502.5,
    volume: 800000,
  },
  {
    datetime: "2025-04-21T11:00:00",
    open: 502.5,
    high: 504,
    low: 497,
    close: 503,
    volume: 1200000,
  }, // Hammer Buy!

  // --- Dienstag: Hammer Sell ---
  {
    datetime: "2025-04-22T10:00:00",
    open: 505,
    high: 510,
    low: 504,
    close: 506,
    volume: 950000,
  },
  {
    datetime: "2025-04-22T10:30:00",
    open: 506,
    high: 511,
    low: 505,
    close: 507,
    volume: 870000,
  },
  {
    datetime: "2025-04-22T11:00:00",
    open: 507,
    high: 512,
    low: 506,
    close: 508,
    volume: 900000,
  }, // Hammer Sell!

  // --- Mittwoch: Shooting Star ---
  {
    datetime: "2025-04-23T10:00:00",
    open: 512,
    high: 520,
    low: 511,
    close: 511,
    volume: 100000,
  },
  {
    datetime: "2025-04-23T10:30:00",
    open: 511,
    high: 516,
    low: 510,
    close: 511.5,
    volume: 950000,
  },
  {
    datetime: "2025-04-23T11:00:00",
    open: 511.5,
    high: 520,
    low: 511,
    close: 512,
    volume: 1000000,
  }, // Shooting Star!

  // --- Donnerstag: SMA Cross Buy ---
  {
    datetime: "2025-04-24T10:00:00",
    open: 480,
    high: 482,
    low: 479,
    close: 481,
    volume: 950000,
  },
  {
    datetime: "2025-04-24T10:30:00",
    open: 481,
    high: 484,
    low: 480,
    close: 483,
    volume: 870000,
  },
  {
    datetime: "2025-04-24T11:00:00",
    open: 483,
    high: 487,
    low: 482,
    close: 486,
    volume: 900000,
  }, // SMA Cross Buy vorbereitet

  // --- Freitag: SMA Cross Sell ---
  {
    datetime: "2025-04-25T10:00:00",
    open: 490,
    high: 492,
    low: 489,
    close: 491,
    volume: 950000,
  },
  {
    datetime: "2025-04-25T10:30:00",
    open: 491,
    high: 493,
    low: 490,
    close: 491.5,
    volume: 870000,
  },
  {
    datetime: "2025-04-25T11:00:00",
    open: 491.5,
    high: 492,
    low: 485,
    close: 487,
    volume: 900000,
  }, // SMA Cross Sell vorbereitet

  {
    datetime: "2025-04-26T09:30:00", // Samstag
    open: 0,
    high: 0,
    low: 0,
    close: 0,
    volume: 0,
  },

  {
    datetime: "2025-04-27T09:30:00", // Sonntag
    open: 0,
    high: 0,
    low: 0,
    close: 0,
    volume: 0,
  },
];

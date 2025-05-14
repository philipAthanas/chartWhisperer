// import { calculateRSI } from "@/analysis/indicators/rsiCalculator.js";
// import { detectHammer } from "@/analysis/signals/detectHammer.js";
// import { detectDoji } from "@/analysis/signals/detectDoji.js";
// import { gapFadeConfig } from "@/strategies/gapFade/config/gapFadeConfig.js";

export const mockIntradayData = [
  // Montag – Abschluss tief
  {
    time: "2025-05-05T14:00:00",
    open: 100,
    high: 100.5,
    low: 99.5,
    close: 100,
    volume: 900,
  },
  {
    time: "2025-05-05T14:30:00",
    open: 100,
    high: 100.5,
    low: 99.5,
    close: 100,
    volume: 900,
  },
  {
    time: "2025-05-05T15:00:00",
    open: 100,
    high: 100.5,
    low: 99.5,
    close: 100,
    volume: 900,
  },
  {
    time: "2025-05-05T15:30:00",
    open: 100,
    high: 100.5,
    low: 99.5,
    close: 100,
    volume: 900,
  },
  {
    time: "2025-05-05T15:55:00",
    open: 100,
    high: 101,
    low: 99,
    close: 100,
    volume: 1000,
  },

  // Dienstag – starker Gap Up
  {
    time: "2025-05-06T09:30:00", // OPEN GAP
    open: 106, // +6%
    high: 107,
    low: 105.5,
    close: 106.2,
    volume: 1000,
  },
  {
    time: "2025-05-05T13:30:00",
    open: 100,
    high: 101,
    low: 99.5,
    close: 100,
    volume: 800,
  },
  {
    time: "2025-05-06T09:35:00", // Hammer
    open: 106.2,
    high: 106.3,
    low: 105.5,
    close: 106.1,
    volume: 1000,
  },

  // Restliche Candles neutral
  {
    time: "2025-05-06T09:50:00",
    open: 106,
    high: 106.2,
    low: 105.8,
    close: 106,
    volume: 950,
  },
  {
    time: "2025-05-06T10:05:00",
    open: 106,
    high: 106.2,
    low: 105.9,
    close: 106,
    volume: 950,
  },
  // 🧪 2025-05-07: Hammer Buy Candle
  {
    time: "2025-05-07T09:30:00",
    open: 100,
    high: 101,
    low: 98.5,
    close: 100.8, // Close nahe High ⇒ Hammer
    volume: 1200,
  },

  // 🧪 2025-05-07: Shooting Star Sell Candle
  {
    time: "2025-05-07T09:45:00",
    open: 101.2,
    high: 102.5,
    low: 101,
    close: 101.3, // Close nahe Low ⇒ Shooting Star
    volume: 1100,
  },

  // 🧪 2025-05-07: Neutrale Candle (kein Signal)
  {
    time: "2025-05-07T10:00:00",
    open: 101.3,
    high: 101.6,
    low: 101.1,
    close: 101.4,
    volume: 900,
  },
  {
    time: "2025-05-07T10:15:00",
    open: 101.5,
    high: 102,
    low: 100.3,
    close: 100.9, // Close nicht ganz am Hoch ⇒ schwacher Hammer
    volume: 1000,
  },
];

// Validierung direkt im DEV-Modus
if (import.meta.env?.DEV) {
  // const config = gapFadeConfig.gapFade;
  // const closes = mockIntradayData.map((c) => c.close);
  // const rsiArr = calculateRSI(closes, 2);
  // // 🔍 Finde den letzten Candle vom Vortag
  // const prevDay = "2025-05-05";
  // const currentDay = "2025-05-06";
  // const prevDayCandles = mockIntradayData.filter((c) =>
  //   c.time.startsWith(prevDay)
  // );
  // const currentDayCandles = mockIntradayData.filter((c) =>
  //   c.time.startsWith(currentDay)
  // );
  // const prev = prevDayCandles.at(-1); // letzter vom Vortag
  // const open = currentDayCandles[0]; // erster vom aktuellen Tag
  // const confirm = currentDayCandles[1]; // Bestätigungskerze danach
  // const gap = (open.open - prev.close) / prev.close;
  // const rsi = rsiArr[mockIntradayData.indexOf(open)];
  // const hammer = detectHammer(confirm) !== "Hold";
  // const doji = detectDoji(confirm) !== "Hold";
  // console.log("🧪 Gap-Fade-Test-Daten:");
  // console.table({
  //   "Gap %": (gap * 100).toFixed(2) + "%",
  //   RSI: rsi?.toFixed(2),
  //   isUpGap: gap > config.gapThreshold,
  //   isOverbought: rsi > config.rsi.overbought,
  //   hammer,
  //   doji,
  //   valid:
  //     gap > config.gapThreshold &&
  //     rsi > config.rsi.overbought &&
  //     (hammer || doji),
  // });
}

import { calculateRSI } from "@/analysis/indicators/rsiCalculator.js";
import { detectHammer } from "@/analysis/signals/detectHammer.js";
import { detectDoji } from "@/analysis/signals/detectDoji.js";
import { gapFadeConfig } from "@/strategies/gapFade/config/gapFadeConfig.js";

export const mockIntradayData = [
  // Montag – neutral
  {
    time: "2025-05-05T15:55:00",
    open: 100,
    high: 101,
    low: 99.5,
    close: 100,
    volume: 1100,
  },

  // Dienstag – neutral
  {
    time: "2025-05-06T09:30:00",
    open: 100,
    high: 101,
    low: 99,
    close: 100.2,
    volume: 1200,
  },
  {
    time: "2025-05-06T09:45:00",
    open: 100.2,
    high: 100.8,
    low: 100,
    close: 100.1,
    volume: 1000,
  },

  // Mittwoch – GAP-Fade Setup mit Hammer
  {
    time: "2025-05-07T09:30:00", // GAP-Open
    open: 105,
    high: 106,
    low: 104,
    close: 105.5,
    volume: 1100,
  },
  {
    time: "2025-05-07T09:35:00", // Hammer Candle
    open: 105.5,
    high: 106,
    low: 105,
    close: 105.3,
    volume: 1000,
  },

  // Donnerstag – neutral
  {
    time: "2025-05-08T09:30:00",
    open: 105,
    high: 105.5,
    low: 104.5,
    close: 105.1,
    volume: 900,
  },
  {
    time: "2025-05-08T09:45:00",
    open: 105.1,
    high: 105.3,
    low: 104.9,
    close: 105,
    volume: 950,
  },

  // Freitag – neutral
  {
    time: "2025-05-09T09:30:00",
    open: 105,
    high: 105.4,
    low: 104.8,
    close: 105.2,
    volume: 1000,
  },
  {
    time: "2025-05-09T09:45:00",
    open: 105.2,
    high: 105.6,
    low: 105,
    close: 105.3,
    volume: 1050,
  },
];

// ✅ Validierung (für Testzwecke)
if (import.meta.env?.DEV) {
  {
    const config = gapFadeConfig.gapFadeV1;
    const closes = mockIntradayData.map((c) => c.close);
    const rsiArr = calculateRSI(closes, 2);

    if (mockIntradayData.length >= 3) {
      const prev = mockIntradayData[0];
      const open = mockIntradayData[1];
      const confirm = mockIntradayData[2];
      const gap = (open.open - prev.close) / prev.close;
      const rsi = rsiArr[1];

      const isUpGap = gap > config.gapThreshold;
      const isOverbought = rsi > config.rsi.overbought;
      const hammer = detectHammer(confirm) !== "Hold";
      const doji = detectDoji(confirm) !== "Hold";

      console.log("🧪 Gap-Fade-Mock-Test:");
      console.table({
        gap: (gap * 100).toFixed(2) + "%",
        rsi: rsi?.toFixed(2),
        isUpGap,
        isOverbought,
        hammer,
        doji,
        valid: isUpGap && isOverbought && (hammer || doji),
      });
    } else {
      console.warn("⚠️ mockIntradayData enthält weniger als 3 Kerzen");
    }
  }
}

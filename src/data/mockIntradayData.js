import { calculateRSI } from "@/utils/indicators/rsiCalculator.js";
import { detectHammer } from "@/utils/signals/detectHammer.js";
import { detectDoji } from "@/utils/signals/detectDoji.js";
import { gapFadeConfig } from "@/strategies/gapFade/gapFadeConfig.js";

export const mockIntradayData = [
  {
    time: "2025-05-06T15:55:00", // Tag 1 – Schlusskurs
    open: 100,
    high: 101,
    low: 99.5,
    close: 100,
    volume: 1200,
  },
  {
    time: "2025-05-07T09:30:00", // Neuer Tag, Gapperöffnung (Gap + RSI + Signal)
    open: 101, // => +1% Gap (über 0.5%)
    high: 103,
    low: 99,
    close: 103,
    volume: 1100,
  },
  {
    time: "2025-05-07T09:35:00", // Bestätigungskerze
    open: 103,
    high: 103.5,
    low: 102,
    close: 102.8,
    volume: 1000,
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

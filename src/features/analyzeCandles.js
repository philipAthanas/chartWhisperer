import { calculateRSI } from "@/utils/indicators/rsiCalculator";
import { calculateSMA } from "@/utils/indicators/movingAverageCalculator";
import { detectHammer } from "@/utils/signals/detectHammer";
import { detectHammerPlusRSI } from "@/utils/signals/detectHammerPlusRSI";
import { detectShootingStar } from "@/utils/signals/detectShootingStar";
import { detectSmaCrossWithRsi } from "@/utils/signals/detectSmaCrossWithRsi";

export function analyzeCandles(candles, activeStrategies) {
  const closes = candles.map((c) => c.close);
  const rsiValues = calculateRSI(closes);
  const sma50 = calculateSMA(closes, 50);
  const sma200 = calculateSMA(closes, 200);

  return candles.map((candle, idx) => {
    const base = {
      ...candle,
      rsi: rsiValues[idx] ?? null,
      sma50: sma50[idx] ?? null,
      sma200: sma200[idx] ?? null,
    };

    let signal = "Hold";
    let sources = [];

    if (activeStrategies.includes("hammer")) {
      const result = detectHammer(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("Hammer");
      }
    }

    if (activeStrategies.includes("hammerPlusRSI")) {
      const result = detectHammerPlusRSI(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("Hammer + RSI");
      }
    }

    if (activeStrategies.includes("shootingStar")) {
      const result = detectShootingStar(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("Shooting Star");
      }
    }

    if (activeStrategies.includes("smaCrossWithRsi")) {
      const result = detectSmaCrossWithRsi(base);
      if (result !== "Hold") {
        signal = result;
        sources.push("SMA Cross");
      }
    }

    return { ...base, signal, sources };
  });
}

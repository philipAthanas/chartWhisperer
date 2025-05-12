// /strategies/detectGapFadeSignal.js
// Erkennung valider Gap-Fade-Setups mit vollständigem Signalobjekt

import { calculateRSI } from "../../utils/indicators/rsiCalculator.js";
import { detectHammer } from "../../utils/signals/detectHammer.js";
import { detectDoji } from "../../utils/signals/detectDoji.js";
import { gapFadeConfig } from "../../strategies/gapFade/gapFadeConfig.js";

const config = gapFadeConfig.gapFadeV1;

function calculateGapPercent(open, prevClose) {
  return (open - prevClose) / prevClose;
}

export function detectGapFadeSignal(candles) {
  const signals = [];
  if (!Array.isArray(candles) || candles.length < 2) return [];

  const closes = candles.map((c) => c.close);
  const rsiArray = calculateRSI(closes, 2);

  for (let i = 1; i < candles.length; i++) {
    const prev = candles[i - 1];
    const curr = candles[i];

    const gapPct = calculateGapPercent(curr.open, prev.close);
    const rsi = rsiArray[i];

    const isUpGap = gapPct > config.gapThreshold;
    const isDownGap = gapPct < -config.gapThreshold;

    const isOverbought = rsi > config.rsi.overbought;
    const isOversold = rsi < config.rsi.oversold;

    const isValidGap = (isUpGap && isOverbought) || (isDownGap && isOversold);
    if (!isValidGap) continue;

    // Trigger: Candle-Pattern
    const hammer = detectHammer(curr) !== "Hold";
    const doji = detectDoji(curr) !== "Hold";
    const validPattern = hammer || doji;
    if (!validPattern) continue;

    const direction = isUpGap ? "sell" : "buy";
    const entryPrice = curr.close;
    const stopLoss =
      direction === "sell"
        ? Math.max(curr.high, curr.open)
        : Math.min(curr.low, curr.open);
    const risk = Math.abs(entryPrice - stopLoss);
    const target =
      direction === "sell"
        ? entryPrice - config.riskMultiple * risk
        : entryPrice + config.riskMultiple * risk;

    const pattern = hammer ? "hammer" : "doji";

    signals.push({
      time: curr.time,
      type: direction,
      entryPrice,
      stopLoss,
      target,
      strategyId: "gapFadeV1",
      reason: {
        gapPercent: +(gapPct * 100).toFixed(2),
        rsi2: +rsi.toFixed(2),
        pattern,
        entryCandle: curr,
      },
    });
  }

  return signals;
}

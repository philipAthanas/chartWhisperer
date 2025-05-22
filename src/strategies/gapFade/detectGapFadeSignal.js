// /strategies/detectGapFadeSignal.js
// Erkennung valider Gap-Fade-Setups mit vollständigem Signalobjekt

// import { calculateRSI } from "../../analysiss/indicators/rsiCalculator.js";
import { detectHammer } from "../../analysis/signals/detectHammer.js";
import { detectDoji } from "../../analysis/signals/detectDoji.js";
import { gapFadeConfig } from "./config/gapFadeConfig.js";

const config = gapFadeConfig.gapFade;

function calculateGapPercent(open, prevClose) {
  return (open - prevClose) / prevClose;
}

export function detectGapFadeSignal(candles, rsiArray = []) {
  if (!Array.isArray(candles) || candles.length < 3) return [];

  const signals = [];

  for (let i = 2; i < candles.length; i++) {
    const prev = candles[i - 2];
    const open = candles[i - 1];
    const confirm = candles[i];

    const gapPct = calculateGapPercent(open.open, prev.close);
    const rsi = rsiArray[i - 1]; // RSI der Open-Kerze

    // console.log("🔍 Prüfung Gap/RSI", {
    //   gapPct,
    //   rsi,
    //   candleIndex: i,
    //   open,
    //   confirm,
    // });

    if (rsi == null) continue; // Überspringe, wenn kein gültiger RSI

    const isUpGap = gapPct > config.gapThreshold;
    const isDownGap = gapPct < -config.gapThreshold;

    const isOverbought = rsi > config.rsi.overbought;
    const isOversold = rsi < config.rsi.oversold;

    const hammer = detectHammer(confirm) !== "Hold";
    const doji = detectDoji(confirm) !== "Hold";
    const validPattern = hammer || doji;
    if (!validPattern) continue;

    const isValidGap = (isUpGap && isOverbought) || (isDownGap && isOversold);
    // console.log("🔍 Details:", {
    //   gapPct: (gapPct * 100).toFixed(2) + "%",
    //   rsi,
    //   isUpGap,
    //   isOverbought,
    //   hammer,
    //   doji,
    //   valid: isValidGap && (hammer || doji),
    // });
    if (!isValidGap) continue;

    const direction = isUpGap ? "Sell" : "Buy";
    const entryPrice = confirm.close;
    const stopLoss =
      direction === "Sell"
        ? Math.max(confirm.high, confirm.open)
        : Math.min(confirm.low, confirm.open);
    const risk = Math.abs(entryPrice - stopLoss);
    const target =
      direction === "Sell"
        ? entryPrice - config.riskMultiple * risk
        : entryPrice + config.riskMultiple * risk;

    const pattern = hammer ? "hammer" : "doji";

    signals.push({
      time: new Date(confirm.time).toISOString(),
      type: direction,
      entryPrice,
      stopLoss,
      target,
      strategyId: "gapfade",
      reason: {
        gapPercent: +(gapPct * 100).toFixed(2),
        rsi2: +rsi.toFixed(2),
        pattern,
        entryCandle: { ...confirm, time: new Date(confirm.time).toISOString() },
      },
    });
  }

  return signals;
}

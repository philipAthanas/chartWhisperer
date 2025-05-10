// 📂 src/strategies/gapFadeStrategy.js
// Strategie-Logik zur Erkennung eines Gap-Fade-Signals
// Liefert Signale basierend auf Gap, RSI und Candle-Muster

export function detectGapFadeSignal(candles, rsiValues) {
  const signals = [];

  console.log("🔎 RSI-Werte:", rsiValues);
  console.log("📊 Candles:", candles.slice(0, 3));

  const prevCandle = candles[0];
  const openCandle = candles[1];
  const confirmCandle = candles[2];
  const prevClose = prevCandle.close;
  const gapPct = ((openCandle.open - prevClose) / prevClose) * 100;

  // ⬆️ SHORT-SETUP (Gap Up)
  const isGapUp = gapPct > 0.5;
  const rsi = openCandle.rsi2 ?? rsiValues[1] ?? 50;
  const isOverbought = rsi > 85;
  const isBearishConfirm = confirmCandle.close < confirmCandle.open;

  console.log("🧪 Prüfe Bedingungen:", {
    isGapUp,
    isOverbought,
    isBearishConfirm,
  });

  if (isGapUp && isOverbought && isBearishConfirm) {
    signals.push({
      type: "sell",
      entryPrice: confirmCandle.close,
      stopLoss: confirmCandle.high * 1.003,
      target: prevClose,
      time: confirmCandle.time,
    });
  }

  // ⬇️ LONG-SETUP (Gap Down)
  const isGapDown = gapPct < -0.5;
  const isOversold = rsi < 15;
  const isBullishConfirm = confirmCandle.close > confirmCandle.open;
  const rsiStillLow = rsiValues[2] <= 30;

  if (isGapDown && isOversold && isBullishConfirm && rsiStillLow) {
    signals.push({
      type: "buy",
      entryPrice: confirmCandle.close,
      stopLoss: confirmCandle.low * 0.997,
      target: prevClose,
      time: confirmCandle.time,
    });
  }

  return signals;
}

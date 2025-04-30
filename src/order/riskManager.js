const DEFAULT_CAPITAL = 10000;
let currentCapital = DEFAULT_CAPITAL;

export const riskManager = {
  config: {
    riskPercentPerTrade: 1, // 1% vom Kapital
    stopLossPercent: 2, // 2% unter Einstieg
  },

  // 👉 Aktuelles Kapital setzen bei Reset
  setCapital(amount) {
    currentCapital = amount;
  },

  // 📉 Kapital abziehen nach Verlust (optional: PnL-Tracking)
  applyPnL(pnl) {
    currentCapital += pnl;
    return currentCapital;
  },

  getCapital() {
    return currentCapital;
  },

  // 📐 Position berechnen: Wie viele Einheiten kann ich kaufen?
  calculatePosition(entryPrice) {
    const riskDollar = (this.config.riskPercentPerTrade / 100) * currentCapital;
    const stopLossDollar = (this.config.stopLossPercent / 100) * entryPrice;
    const quantity = Math.floor(riskDollar / stopLossDollar);
    return {
      quantity: quantity > 0 ? quantity : 0,
      riskDollar,
      stopLossDollar,
    };
  },

  // 🔻 Berechne absoluten StopLoss-Wert
  calculateStopLoss(entryPrice) {
    const stop = entryPrice - (this.config.stopLossPercent / 100) * entryPrice;
    return parseFloat(stop.toFixed(2));
  },
};

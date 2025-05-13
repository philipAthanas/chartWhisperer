// riskManager.js
// Verwaltet Kapital, berechnet Positionsgröße & StopLoss nach Risiko.
// Unterstützt dynamischen und prozentbasierten SL.
// Bietet applyPnL für Kapitalkurve in Simulationen.

const DEFAULT_CAPITAL = 10000;
let currentCapital = DEFAULT_CAPITAL;

export const riskManager = {
  config: {
    riskPercentPerTrade: 1, // zB 1% vom Kapital
    stopLossPercent: 2, // Optional: für prozentbasierten SL
  },

  setCapital(amount) {
    currentCapital = amount;
  },

  getCapital() {
    return currentCapital;
  },

  applyPnL(pnl) {
    currentCapital += pnl;
    return currentCapital;
  },

  // 💰 Prozentbasiert: Wie viel darf ich bei fixem % SL kaufen?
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

  // 🔻 Prozentbasierter SL unterhalb Einstieg
  calculateStopLoss(entryPrice) {
    const stop = entryPrice - (this.config.stopLossPercent / 100) * entryPrice;
    return parseFloat(stop.toFixed(2));
  },

  // 📐 Dynamischer SL: Wie viel darf ich bei fixem Stop-Preis kaufen?
  calculatePositionSize(entryPrice, stopPrice) {
    const riskDollar = (this.config.riskPercentPerTrade / 100) * currentCapital;
    const stopDistance = Math.abs(entryPrice - stopPrice);
    if (stopDistance === 0) {
      return { quantity: 0, riskDollar, stopDistance };
    }
    const quantity = Math.floor(riskDollar / stopDistance);
    return {
      quantity: quantity > 0 ? quantity : 0,
      riskDollar,
      stopDistance,
    };
  },
};

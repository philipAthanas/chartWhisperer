// const DEFAULT_CAPITAL = 10000;
// let currentCapital = DEFAULT_CAPITAL;

// export const riskManager = {
//   config: {
//     riskPercentPerTrade: 1, // 1% vom Kapital
//     stopLossPercent: 2, // 2% unter Einstieg
//   },

//   // 👉 Aktuelles Kapital setzen bei Reset
//   setCapital(amount) {
//     currentCapital = amount;
//   },

//   // 📉 Kapital abziehen nach Verlust (optional: PnL-Tracking)
//   applyPnL(pnl) {
//     currentCapital += pnl;
//     return currentCapital;
//   },

//   getCapital() {
//     return currentCapital;
//   },

//   // 📐 Position berechnen: Wie viele Einheiten kann ich kaufen?
//   calculatePosition(entryPrice) {
//     const riskDollar = (this.config.riskPercentPerTrade / 100) * currentCapital;
//     const stopLossDollar = (this.config.stopLossPercent / 100) * entryPrice;
//     const quantity = Math.floor(riskDollar / stopLossDollar);
//     return {
//       quantity: quantity > 0 ? quantity : 0,
//       riskDollar,
//       stopLossDollar,
//     };
//   },

//   // 🔻 Berechne absoluten StopLoss-Wert
//   calculateStopLoss(entryPrice) {
//     const stop = entryPrice - (this.config.stopLossPercent / 100) * entryPrice;
//     return parseFloat(stop.toFixed(2));
//   },
// };

const DEFAULT_CAPITAL = 10000;
let currentCapital = DEFAULT_CAPITAL;

export const riskManager = {
  config: {
    riskPercentPerTrade: 1, // z.B. 1% vom Kapital
  },

  // Aktuelles Kapital setzen (z.B. bei Reset)
  setCapital(amount) {
    currentCapital = amount;
  },

  getCapital() {
    return currentCapital;
  },

  // Kapital nach Gewinn oder Verlust anpassen
  applyPnL(pnl) {
    currentCapital += pnl;
    return currentCapital;
  },

  // 📐 Positionsgröße basierend auf Entry & Stop berechnen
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

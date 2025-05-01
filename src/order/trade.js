const TRADING_FEE_PER_TRADE = 1.0; // z.B. 1 $ pauschal pro Trade
const CAPITAL_GAINS_TAX_RATE = 0.26375; // 26,375 % für D ohne Kirchensteuer

export class Trade {
  constructor({
    symbol,
    type,
    entryPrice,
    quantity,
    time,
    stopLossPrice = null, // 🆕 NEU
  }) {
    this.symbol = symbol ?? "TEST";
    this.type = type ?? "buy";
    this.entryPrice = entryPrice ?? 100;
    this.quantity = quantity ?? 1;
    this.time = time ?? new Date().toISOString();

    this.stopLossPrice = stopLossPrice; // 🆕 NEU
    this.exitPrice = null;
    this.exitTime = null;
    this.pnl = null;
  }

  closeTrade(exitPrice, exitTime) {
    this.exitPrice = exitPrice;
    this.exitTime = exitTime;

    const grossPnl =
      (this.exitPrice - this.entryPrice) *
      this.quantity *
      (this.type === "buy" ? 1 : -1);

    // ➕ Abzug Gebühren (pro Entry + Exit)
    const totalFees = TRADING_FEE_PER_TRADE * 2;

    // ➕ Steuer nur auf Gewinne > 0
    const tax = grossPnl > 0 ? grossPnl * CAPITAL_GAINS_TAX_RATE : 0;

    // 🧮 Netto-Gewinn nach Steuer und Gebühren
    this.pnl = grossPnl - tax - totalFees;
    this.taxPaid = tax;
    this.feesPaid = totalFees;
    this.grossPnl = grossPnl;
  }

  isOpen() {
    return this.exitPrice === null;
  }

  // 🆕 prüft, ob aktueller Kurs den Stop-Loss erreicht
  shouldStopOut(currentPrice) {
    if (!this.stopLossPrice || !this.isOpen()) return false;

    return this.type === "buy"
      ? currentPrice <= this.stopLossPrice
      : currentPrice >= this.stopLossPrice;
  }
}

export class Trade {
  constructor({ symbol, type, entryPrice, quantity, time }) {
    this.symbol = symbol;
    this.type = type; // "buy" oder "sell"
    this.entryPrice = entryPrice;
    this.quantity = quantity;
    this.time = time;
    this.exitPrice = null;
    this.exitTime = null;
    this.pnl = null; // Profit & Loss
  }

  closeTrade(exitPrice, exitTime) {
    this.exitPrice = exitPrice;
    this.exitTime = exitTime;
    this.pnl =
      (this.exitPrice - this.entryPrice) *
      this.quantity *
      (this.type === "buy" ? 1 : -1);
  }

  isOpen() {
    return this.exitPrice === null;
  }
}

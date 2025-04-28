// 📂 src/order/trade.js

export class Trade {
  constructor({ symbol, type, entryPrice, quantity, time }) {
    this.symbol = symbol ?? "TEST"; // falls kein Wert übergeben wird
    this.type = type ?? "buy"; // "buy" oder "sell"
    this.entryPrice = entryPrice ?? 100;
    this.quantity = quantity ?? 1;
    this.time = time ?? new Date().toISOString();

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

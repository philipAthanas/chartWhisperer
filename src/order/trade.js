// 📂 src/order/trade.js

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
    this.pnl =
      (this.exitPrice - this.entryPrice) *
      this.quantity *
      (this.type === "buy" ? 1 : -1);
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

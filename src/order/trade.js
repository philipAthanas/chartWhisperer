import { getTradeFee } from "@/config/tradeCosts.js";

const CAPITAL_GAINS_TAX_RATE = 0.26375; // 🇩🇪 26,375 % (ohne Kirchensteuer)

export class Trade {
  constructor({
    symbol,
    type,
    entryPrice,
    quantity,
    time,
    stopLossPrice = null,
  }) {
    this.symbol = symbol ?? "TEST";
    this.type = type ?? "buy";
    this.entryPrice = entryPrice ?? 100;
    this.quantity = quantity ?? 1;
    this.time = time ?? new Date().toISOString();

    this.stopLossPrice = stopLossPrice;
    this.exitPrice = null;
    this.exitTime = null;
    this.pnl = null;

    const volume = this.entryPrice * this.quantity;
    this.feesPaid = getTradeFee({ symbol: this.symbol, volume });

    this.taxPaid = 0;
    this.grossPnl = 0;
  }

  closeTrade(exitPrice, exitTime) {
    this.exitPrice = exitPrice;
    this.exitTime = exitTime;

    const gross =
      (this.exitPrice - this.entryPrice) *
      this.quantity *
      (this.type === "buy" ? 1 : -1);

    this.taxPaid = gross > 0 ? gross * CAPITAL_GAINS_TAX_RATE : 0;

    this.pnl = gross - this.taxPaid - this.feesPaid;
    this.grossPnl = gross;
  }

  isOpen() {
    return this.exitPrice === null;
  }

  shouldStopOut(currentPrice) {
    if (!this.stopLossPrice || !this.isOpen()) return false;
    return this.type === "buy"
      ? currentPrice <= this.stopLossPrice
      : currentPrice >= this.stopLossPrice;
  }
}

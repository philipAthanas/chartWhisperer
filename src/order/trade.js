// ✅ Zentrale Trade-Klasse für alle Handelsaktionen
// Berechnet Gebühren, Steuern, Brutto-/Netto-PnL und unterstützt Stop-Loss
// Verwendet symbolabhängige Gebührenlogik über getTradeFee()

import { getTradeFee } from "../config/tradeCosts.js";

const CAPITAL_GAINS_TAX_RATE = 0.26375; // 🇩🇪 26,375 %

export class Trade {
  constructor({
    symbol,
    type,
    entryPrice,
    quantity,
    time,
    stopLossPrice = null,
    source = null,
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
    this.source = source ?? "Unknown";

    const entryVolume = this.entryPrice * this.quantity;
    this.entryVolume = entryVolume;
    this.feesPaid = parseFloat(
      getTradeFee({ symbol: this.symbol, entryVolume }).toFixed(2)
    );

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

    this.taxPaid =
      gross > 0 ? parseFloat((gross * CAPITAL_GAINS_TAX_RATE).toFixed(2)) : 0;
    this.grossPnl = parseFloat(gross.toFixed(2));
    this.pnl = parseFloat(
      (this.grossPnl - this.taxPaid - this.feesPaid).toFixed(2)
    );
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

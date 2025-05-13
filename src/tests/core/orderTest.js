// 📂 /src/order/tests/orderTests.js
// Unit-Tests für die OrderManager-Klasse: überprüft Trade-Eröffnung, Schließung, PnL-Berechnung & Schutzmechanismen.

import { test, assert } from "./testUtils.js";
import { orderManager } from "../../core/orderManager.js";

// 📋 UNIT TESTS für OrderManager (Singleton)

test("OrderManager: Buy-Trade eröffnen und korrekt schließen", () => {
  orderManager.reset();

  const trade = orderManager.openTrade({
    symbol: "SPY",
    type: "buy",
    entryPrice: 100,
    quantity: 1,
    time: new Date().toISOString(),
  });

  assert(trade.isOpen(), "Trade sollte anfangs offen sein");

  orderManager.closeTrade(trade, 110, new Date().toISOString());

  assert(!trade.isOpen(), "Trade sollte nach Schließen nicht mehr offen sein");

  // Erwartet: Brutto = 10, netto = brutto - tax - fee
  const expectedGross = 10;
  const expectedTax = parseFloat((expectedGross * 0.26375).toFixed(2));
  const expectedFee = trade.feesPaid;

  const expectedNet = parseFloat(
    (expectedGross - expectedTax - expectedFee).toFixed(2)
  );

  assert(
    trade.pnl === expectedNet,
    `Netto-Profit sollte ${expectedNet} sein, ist aber ${trade.pnl}`
  );
});

test("OrderManager: Sell-Trade eröffnen und korrekt schließen", () => {
  orderManager.reset();

  const trade = orderManager.openTrade({
    symbol: "SPY",
    type: "sell",
    entryPrice: 100,
    quantity: 1,
    time: new Date().toISOString(),
  });

  assert(trade.isOpen(), "Trade sollte anfangs offen sein");

  orderManager.closeTrade(trade, 90, new Date().toISOString());

  assert(!trade.isOpen(), "Trade sollte nach Schließen nicht mehr offen sein");

  const expectedGross = 10;
  const expectedTax = parseFloat((expectedGross * 0.26375).toFixed(2));
  const expectedFee = trade.feesPaid;
  const expectedNet = parseFloat(
    (expectedGross - expectedTax - expectedFee).toFixed(2)
  );

  assert(
    trade.pnl === expectedNet,
    `Netto-Profit sollte ${expectedNet} sein, ist aber ${trade.pnl}`
  );
});

test("OrderManager: Fehlerhafte Trade-Schließung", () => {
  orderManager.reset();

  const trade = orderManager.openTrade({
    symbol: "SPY",
    type: "buy",
    entryPrice: 100,
    quantity: 1,
    time: new Date().toISOString(),
  });

  orderManager.closeTrade(trade, 110, new Date().toISOString());

  const secondClose = orderManager.closeTrade(
    trade,
    120,
    new Date().toISOString()
  );

  assert(
    secondClose === undefined,
    "Zweiter Abschluss sollte nicht möglich sein"
  );
});

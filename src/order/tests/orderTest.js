import { OrderManager } from "../orderManager.js";
import { test, assert } from "./testUtils.js";

// 📋 UNIT TESTS für OrderManager

// Buy-Trade öffnen und schließen
test("OrderManager: Buy-Trade eröffnen und korrekt schließen", () => {
  const om = new OrderManager();

  const trade = om.openTrade({
    symbol: "SPY",
    type: "buy",
    entryPrice: 100,
    quantity: 1,
    time: new Date().toISOString(),
  });

  assert(trade.isOpen(), "Trade sollte anfangs offen sein");

  om.closeTrade(trade, 110, new Date().toISOString());

  assert(!trade.isOpen(), "Trade sollte nach Schließen nicht mehr offen sein");
  assert(trade.pnl === 10, `Profit sollte 10 sein, ist aber ${trade.pnl}`);
});

// Sell-Trade öffnen und schließen
test("OrderManager: Sell-Trade eröffnen und korrekt schließen", () => {
  const om = new OrderManager();

  const trade = om.openTrade({
    symbol: "SPY",
    type: "sell",
    entryPrice: 100,
    quantity: 1,
    time: new Date().toISOString(),
  });

  assert(trade.isOpen(), "Trade sollte anfangs offen sein");

  om.closeTrade(trade, 90, new Date().toISOString());

  assert(!trade.isOpen(), "Trade sollte nach Schließen nicht mehr offen sein");
  assert(trade.pnl === 10, `Profit sollte 10 sein, ist aber ${trade.pnl}`);
});

// Fehlerhafter Trade-Abschluss
test("OrderManager: Fehlerhafte Trade-Schließung", () => {
  const om = new OrderManager();

  const trade = om.openTrade({
    symbol: "SPY",
    type: "buy",
    entryPrice: 100,
    quantity: 1,
    time: new Date().toISOString(),
  });

  om.closeTrade(trade, 110, new Date().toISOString());

  const secondClose = om.closeTrade(trade, 120, new Date().toISOString());

  assert(
    secondClose === undefined,
    "Zweiter Abschluss sollte nicht möglich sein"
  );
});

import React, { useState } from "react";
import { formatCurrency } from "../utils/formatCurrency.js";

export default function OrderHistory({ orderManager, currency = "EUR" }) {
  const [filterSymbol, setFilterSymbol] = useState("");
  const [filterType, setFilterType] = useState("all"); // all | win | loss
  const closedTrades = orderManager.getClosedTrades();

  const filteredTrades = closedTrades.filter((trade) => {
    const symbolMatch = trade.symbol
      .toLowerCase()
      .includes(filterSymbol.toLowerCase());

    const typeMatch =
      filterType === "all"
        ? true
        : filterType === "win"
        ? trade.pnl > 0
        : trade.pnl < 0;

    return symbolMatch && typeMatch;
  });

  if (closedTrades.length === 0) {
    return <p>Keine abgeschlossenen Trades vorhanden.</p>;
  }

  return (
    <div className="order-history">
      <h3 className="title">📄 Abgeschlossene Trades</h3>

      <div className="trade-filters">
        <input
          type="text"
          placeholder="Symbol filtern (z. B. SPY)"
          value={filterSymbol}
          onChange={(e) => setFilterSymbol(e.target.value)}
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">Alle</option>
          <option value="win">Nur Gewinne</option>
          <option value="loss">Nur Verluste</option>
        </select>
      </div>
      {filteredTrades.length === 0 && (
        <p style={{ textAlign: "center", marginTop: "1rem", color: "#ccc" }}>
          Keine Trades gefunden für diesen Filter.
        </p>
      )}
      <table className="trade-table">
        <thead>
          <tr>
            <th>Zeit</th>
            <th>Symbol</th>
            <th>Typ</th>
            <th>Entry</th>
            <th>Exit</th>
            <th>Stück</th>
            <th>Brutto</th>
            <th>Gebühr</th>
            <th>Steuer</th>
            <th>Netto</th>
          </tr>
        </thead>
        <tbody>
          {filteredTrades.map((trade, index) => (
            <tr key={index}>
              <td>{new Date(trade.exitTime).toLocaleString()}</td>
              <td>{trade.symbol}</td>
              <td>{trade.type.toUpperCase()}</td>
              <td>{formatCurrency(trade.entryPrice, currency)}</td>
              <td>{formatCurrency(trade.exitPrice, currency)}</td>
              <td>{trade.quantity}</td>
              <td>{formatCurrency(trade.grossPnl ?? 0, currency)}</td>
              <td>{formatCurrency(trade.feesPaid ?? 0, currency)}</td>
              <td>{formatCurrency(trade.taxPaid ?? 0, currency)}</td>
              <td>{formatCurrency(trade.pnl ?? 0, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

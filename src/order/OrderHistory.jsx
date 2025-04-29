import React, { useEffect, useState } from "react";

export default function OrderHistory({ orderManager }) {
  const [openTrades, setOpenTrades] = useState([]);
  const [closedTrades, setClosedTrades] = useState([]);
  const [totalProfit, setTotalProfit] = useState(0);

  useEffect(() => {
    setOpenTrades(orderManager.getOpenTrades());
    setClosedTrades(orderManager.getClosedTrades());
    setTotalProfit(orderManager.calculateTotalProfit());
  }, [orderManager]);

  return (
    <div className="order-history">
      <h3>🟢 Offene Trades</h3>
      {openTrades.length === 0 ? (
        <div>Keine offenen Trades.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Typ</th>
              <th>Entry Price</th>
              <th>Quantity</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {openTrades.map((trade, index) => (
              <tr key={index}>
                <td>{trade.symbol}</td>
                <td>{trade.type}</td>
                <td>{trade.entryPrice}</td>
                <td>{trade.quantity}</td>
                <td>{new Date(trade.entryTime).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3>🔴 Geschlossene Trades</h3>
      {closedTrades.length === 0 ? (
        <div>Keine geschlossenen Trades.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Typ</th>
              <th>Entry Price</th>
              <th>Exit Price</th>
              <th>Profit/Loss</th>
              <th>Quantity</th>
              <th>Entry Time</th>
              <th>Exit Time</th>
            </tr>
          </thead>
          <tbody>
            {closedTrades.map((trade, index) => (
              <tr key={index}>
                <td>{trade.symbol}</td>
                <td>{trade.type}</td>
                <td>{trade.entryPrice}</td>
                <td>{trade.exitPrice}</td>
                <td>{trade.pnl?.toFixed(2)}</td>
                <td>{trade.quantity}</td>
                <td>{new Date(trade.entryTime).toLocaleString()}</td>
                <td>{new Date(trade.exitTime).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h4>💰 Gesamtgewinn/Verlust: {totalProfit.toFixed(2)} </h4>
    </div>
  );
}

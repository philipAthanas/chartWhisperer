// 🧪 StrategieSimulator.jsx
// Führt eine einzelne Strategielogik gegen fetched Intraday-Daten aus (aktuell Hammer+RSI + SMA Cross)
// Simuliert Entry/Exit inklusive Riskmanagement, loggt Trades & berechnet Performance-Kennzahlen.
// Dient als schneller Testlauf für Strategieideen ohne UI-Visualisierung.

import React, { useState } from "react";
import { fetchIntradayData } from "@/api/fetchIntradayData.js";
// import { mockFetchIntradayData } from "@/api/mockFetchIntradayData.js";
import { analyzeCandles } from "@/features/analyzeCandles.js";
import { OrderManager } from "@/order/orderManager.js";
import { riskManager } from "@/order/riskManager.js";
import { tradeLogger } from "@/order/tradeLogger.js";
import { calculatePerformance } from "@/order/performanceReport.js";

const orderManager = new OrderManager();

export default function StrategySimulator() {
  const [result, setResult] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const runSimulation = async () => {
    setIsRunning(true);
    tradeLogger.clearLog();
    orderManager.openTrades = [];
    orderManager.closedTrades = [];
    riskManager.setCapital(10000);

    const { data } = await fetchIntradayData("SPY", "15min", "2025-04-01");
    const analyzed = analyzeCandles(data, ["Hammer+RSI", "SMA Cross"]);

    let activeTrade = null;

    for (const candle of analyzed) {
      const signal = candle.signal;

      if (activeTrade && activeTrade.shouldStopOut(candle.close)) {
        orderManager.closeTrade(activeTrade, candle.close, candle.time);
        riskManager.applyPnL(activeTrade.pnl);
        activeTrade = null;
        continue;
      }

      if (!activeTrade && signal === "Buy") {
        const entryPrice = candle.close;
        const { quantity } = riskManager.calculatePosition(entryPrice);
        const stopLoss = riskManager.calculateStopLoss(entryPrice);

        if (quantity <= 0) continue;

        activeTrade = orderManager.openTrade({
          symbol: candle.symbol || "SPY",
          type: "buy",
          entryPrice,
          quantity,
          stopLossPrice: stopLoss,
          time: candle.time,
        });

        candle.stopLossPrice = stopLoss;
        tradeLogger.logTrade(activeTrade);
      }
    }

    // Falls zum Schluss noch offen: schließen
    if (activeTrade) {
      orderManager.closeTrade(
        activeTrade,
        analyzed.at(-1).close,
        analyzed.at(-1).time
      );
      riskManager.applyPnL(activeTrade.pnl);
    }

    const stats = calculatePerformance(orderManager.getClosedTrades());
    setResult(stats);
    setIsRunning(false);
  };

  return (
    <div className="strategy-simulator">
      <h3 className="title">🔁 Strategie-Simulator</h3>
      <button onClick={runSimulation} disabled={isRunning}>
        {isRunning ? "Simuliere..." : "Simulation starten"}
      </button>

      {result && (
        <div className="summary">
          <p>Gesamte Trades: {result.totalTrades}</p>
          <p>Gewinnrate: {result.winRate.toFixed(1)}%</p>
          <p>
            Gesamtgewinn: {result.totalProfit.toFixed(2)}
            {""}$
          </p>
        </div>
      )}
    </div>
  );
}

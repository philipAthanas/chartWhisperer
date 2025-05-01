import React, { useEffect, useState, useRef } from "react";
import { Line } from "react-chartjs-2";
import { analyzeCandles } from "@/features/analyzeCandles.js";
import { createCourseDotsDataset } from "@/features/createCourseDotsDataset.js";
import { createSignalDataset } from "@/features/createSignalDataset.js";
import { createChartOptions } from "@/features/createChartOptions.js";
import { OrderManager } from "@/order/orderManager.js";
import { tradeLogger } from "@/order/tradeLogger.js";
import { fetchIntradayData } from "@/api/fetchIntradayData.js";

const orderManager = new OrderManager();

export default function TradeReplayer() {
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  // eslint-disable-next-line no-unused-vars
  const [visibleCandles, setVisibleCandles] = useState([]);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const allAnalyzedRef = useRef([]);
  const currentIndexRef = useRef(0);
  const intervalRef = useRef(null);

  const updateChart = (candles) => {
    console.log("📊 Update Chart:", candles.length, "Kerzen");
    setChartData({
      labels: candles.map((c) => c.time),
      datasets: [
        createCourseDotsDataset(candles),
        createSignalDataset(candles),
      ],
    });
  };

  const nextCandle = () => {
    const all = allAnalyzedRef.current;
    const index = currentIndexRef.current;
    const next = all[index];

    if (!next) {
      console.warn("✅ Replay abgeschlossen.");
      stopReplay();
      return;
    }

    console.log(
      `⏭️ Kerze ${index + 1}/${all.length}`,
      new Date(next.time).toISOString()
    );

    setVisibleCandles((prev) => {
      const updated = [...prev, next];
      updateChart(updated);
      return updated;
    });

    currentIndexRef.current += 1;
    setDisplayIndex(index + 1);
  };

  const startReplay = () => {
    if (intervalRef.current) return;
    console.log("▶️ Auto-Replay gestartet");
    setIsPlaying(true);
    intervalRef.current = setInterval(nextCandle, 800);
  };

  const stopReplay = () => {
    setIsPlaying(false);
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    console.log("⏹️ Replay gestoppt");
  };

  useEffect(() => {
    const runSimulation = async () => {
      console.log("📡 Hole Marktdaten für Replay...");

      const res = await fetchIntradayData("SPY", "15min");

      if (!res.success || !Array.isArray(res.data)) {
        console.error("❌ Fehler beim Abruf der Daten:", res.message);
        return;
      }

      // 🕒 Nur US-Handelszeit: 13–20 Uhr UTC (09–16 NY)
      const filtered = res.data.filter((c) => {
        const h = new Date(c.time).getUTCHours();
        return h >= 13 && h < 20;
      });

      console.log("✅ Gefilterte Candles:", filtered.length);

      const analyzed = analyzeCandles(filtered, ["hammer"]);
      console.log(
        "🔍 Anzahl erkannter Signale:",
        analyzed.filter((c) => c.signal === "Buy").length
      );

      // 💥 Simulation durchführen (auto-trade)
      orderManager.openTrades = [];
      orderManager.closedTrades = [];
      tradeLogger.clearLog();

      for (const candle of analyzed) {
        const ts = new Date(candle.time).toISOString();

        if (candle.signal === "Buy") {
          const trade = orderManager.openTrade({
            symbol: candle.symbol,
            type: "buy",
            entryPrice: candle.close,
            quantity: 1,
            time: candle.time,
            stopLossPrice: candle.close * 0.98, // Pauschaler SL 2%
            source: "Hammer",
          });
          tradeLogger.logTrade(trade);
          console.log(
            `📥 BUY Signal @ ${ts} ➝ Entry: ${candle.close.toFixed(2)}`
          );
        }

        for (const trade of orderManager.getOpenTrades()) {
          const isBuy = trade.type === "buy";
          const sl = trade.stopLossPrice;
          const hitSL =
            (isBuy && candle.low <= sl) || (!isBuy && candle.high >= sl);

          if (hitSL) {
            const pnl = orderManager.closeTrade(trade, sl, candle.time);
            tradeLogger.logTrade(trade);
            console.log(
              `🛑 StopLoss ausgelöst für ${trade.symbol} ➝ PnL: ${pnl.toFixed(
                2
              )}`
            );
          }
        }
      }

      allAnalyzedRef.current = analyzed;
      currentIndexRef.current = 0;
      setVisibleCandles([]);
      setDisplayIndex(0);
      updateChart([]);
      console.log("✅ Replay bereit. Verwende ▶️ oder 🔁");
    };

    runSimulation();
  }, []);

  return (
    <div className="trade-replayer">
      <h3 className="title">📉 Trade-Replayer – Hammer Strategie</h3>

      <div className="replay-controls">
        <button onClick={nextCandle}>▶️ Nächste Kerze</button>
        <button
          onClick={startReplay}
          disabled={isPlaying || allAnalyzedRef.current.length === 0}>
          🔁 Auto-Play
        </button>
        <button onClick={stopReplay} disabled={!isPlaying}>
          ⏹ Stopp
        </button>
      </div>

      <div style={{ width: "700px", margin: "1rem auto" }}>
        <Line data={chartData} options={createChartOptions()} />
      </div>

      <p>
        Fortschritt: {displayIndex} / {allAnalyzedRef.current.length}
      </p>
      <p>Trades insgesamt: {orderManager.getClosedTrades().length}</p>
    </div>
  );
}

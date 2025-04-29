import React from "react";

export default function SignalTester({ candle }) {
  return (
    <div className="signal-tester success-buy">
      <h3 className="title">Signal Tester</h3>

      <div className="signal-details-form">
        <div>
          <label>Zeit:</label>
          <span>
            {candle?.time
              ? new Date(candle.time).toLocaleString("de-DE", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : ""}
          </span>
        </div>
        <div>
          <label>Open:</label>
          <span>
            {candle?.open !== undefined ? `${candle.open.toFixed(2)} $` : ""}
          </span>
        </div>
        <div>
          <label>High:</label>
          <span>
            {candle?.high !== undefined ? `${candle.high.toFixed(2)} $` : ""}
          </span>
        </div>
        <div>
          <label>Low:</label>
          <span>
            {candle?.low !== undefined ? `${candle.low.toFixed(2)} $` : ""}
          </span>
        </div>
        <div>
          <label>Close:</label>
          <span>
            {candle?.close !== undefined ? `${candle.close.toFixed(2)} $` : ""}
          </span>
        </div>
        <div>
          <label>Volumen:</label>
          <span>
            {candle?.volume !== undefined
              ? candle.volume.toLocaleString("de-DE")
              : ""}
          </span>
        </div>
        <div>
          <label>RSI:</label>
          <span>
            {candle?.rsi !== undefined && candle.rsi !== null
              ? candle.rsi.toFixed(2)
              : ""}
          </span>
        </div>
        <div>
          <label>Signal:</label>
          <span>{candle?.signal || ""}</span>
        </div>
        <div>
          <label>Quelle:</label>
          <span>
            {Array.isArray(candle?.sources) ? candle.sources.join(" + ") : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

import React from "react";
// import { predictCandleSignal } from "../utils/api/predictService";

export default function SignalTester({ candle }) {
  if (!candle) return null; // Kein Candle ausgewählt? ➔ Nichts anzeigen.

  return (
    <div className="signal-tester success-buy">
      <h3 className="title">Signal Tester</h3>

      <div className="signal-details-form">
        <div>
          <label>Zeit:</label>
          <span>
            {new Date(candle.time).toLocaleString("de-DE", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
        <div>
          <label>Open:</label>
          <span>{candle.open.toFixed(2)} $</span>
        </div>
        <div>
          <label>High:</label>
          <span>{candle.high.toFixed(2)} $</span>
        </div>
        <div>
          <label>Low:</label>
          <span>{candle.low.toFixed(2)} $</span>
        </div>
        <div>
          <label>Close:</label>
          <span>{candle.close.toFixed(2)} $</span>
        </div>
        <div>
          <label>Volumen:</label>
          <span>{candle.volume.toLocaleString("de-DE")}</span>
        </div>
        <div>
          <label>RSI:</label>
          <span>{candle.rsi !== null ? candle.rsi.toFixed(2) : "-"}</span>
        </div>
        <div>
          <label>Signal:</label>
          <span>{candle.signal}</span>
        </div>
        <div>
          <label>Quelle:</label>
          <span>
            {Array.isArray(candle.sources) ? candle.sources.join(" + ") : "-"}
          </span>
        </div>
      </div>
    </div>
  );
}

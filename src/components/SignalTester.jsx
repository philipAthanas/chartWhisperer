import React, { useState, useEffect } from "react";
// import { predictCandleSignal } from "../utils/api/predictService";
import { detectHammer } from "../utils/signals/detectHammer";

export default function SignalTester({ candle }) {
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (candle) {
      console.log("Neue Candle empfangen:", candle);
      predictSignal(candle);
    }
  }, [candle]);

  const predictSignal = async (data) => {
    try {
      const signal = detectHammer(data);
      setResult(signal);
      setStatus("success");
    } catch (error) {
      console.error("Fehler bei lokaler Signal-Erkennung:", error);
      setErrorMessage(error.message || "Unbekannter Fehler");
      setResult("Fehler");
      setStatus("error");
    }
  };

  return (
    <div
      className={`signal-tester ${
        status === "success"
          ? result === "Buy"
            ? "success-buy"
            : "success-no-signal"
          : status === "error"
          ? "error"
          : "idle"
      }`}>
      <h3 className="title">Signal Tester</h3>

      {/* Nur die automatische Tabellen-Ansicht */}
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
          <span>{candle?.open?.toFixed(2) || ""} $</span>
        </div>
        <div>
          <label>High:</label>
          <span>{candle?.high?.toFixed(2) || ""} $</span>
        </div>
        <div>
          <label>Low:</label>
          <span>{candle?.low?.toFixed(2) || ""} $</span>
        </div>
        <div>
          <label>Close:</label>
          <span>{candle?.close?.toFixed(2) || ""} $</span>
        </div>
        <div>
          <label>Volumen:</label>
          <span>{candle?.volume?.toLocaleString("de-DE") || ""}</span>
        </div>
        <div>
          <label>RSI:</label>
          <span>
            {candle?.rsi !== null && candle?.rsi !== undefined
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
          <span>{candle?.source || ""}</span>
        </div>
      </div>

      {/* Ergebnisanzeige */}
      {status === "loading" && (
        <p className="subtitle">⏳ Lade Vorhersage...</p>
      )}
      {status === "success" && (
        <p
          className={`subtitle ${
            result === "Buy"
              ? "text-green"
              : result === "Sell"
              ? "text-red"
              : "text-gray"
          }`}>
          ✅ Ergebnis: <strong className="subtitle-result">{result}</strong>
        </p>
      )}
      {status === "error" && (
        <p className="subtitle text-red">
          ❌ Fehler: <strong>{errorMessage}</strong>
        </p>
      )}
    </div>
  );
}

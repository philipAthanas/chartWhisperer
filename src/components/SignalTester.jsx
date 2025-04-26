import React, { useState, useEffect } from "react";
import { extractCandleFeatures } from "../utils/extractors/candleFeatureExtractor";
// import { predictCandleSignal } from "../utils/api/predictService";
import { detectHammer } from "../utils/signals/detectHammer";

export default function SignalTester({ candle }) {
  const [form, setForm] = useState({
    close: "",
    open: "",
    high: "",
    low: "",
    volume: "",
  });
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  // Automatische Vorhersage bei Klick auf Chart
  useEffect(() => {
    if (candle) {
      console.log("Neue Candle empfangen:", candle);
      const features = extractCandleFeatures(candle);

      if (features) {
        setForm({
          close: features.close,
          open: features.open,
          high: features.high,
          low: features.low,
          volume: features.volume,
        });

        // API Request absenden
        predictSignal(features);
      }
    }
  }, [candle]);

  // later: for usind api calls and backend
  // const predictSignal = async (features) => {
  //   setStatus("loading");
  //   try {
  //     const signal = await predictCandleSignal(features);
  //     setResult(signal);
  //     setStatus("success");
  //   } catch (error) {
  //     console.error("Fehler beim Predict:", error);
  //     setResult("Fehler");
  //     setStatus("error");
  //   }
  // };

  // local test - frontend simulation
  const predictSignal = async (data) => {
    try {
      const signal = detectHammer(data);
      setResult(signal);
      setStatus("success"); // ✅
    } catch (error) {
      console.error("Fehler bei lokaler Signal-Erkennung:", error);
      setErrorMessage(error.message || "Unbekannter Fehler");
      setResult("Fehler");
      setStatus("error");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const features = extractCandleFeatures(form);
    predictSignal(features);
  };

  const handleReset = () => {
    setForm({
      close: "",
      open: "",
      high: "",
      low: "",
      volume: "",
    });
    setResult(null);
    setStatus("idle");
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

      <form onSubmit={handleSubmit}>
        {["open", "close", "high", "low", "volume"].map((field) => (
          <div key={field}>
            <label>{field}: </label>
            <input
              type="number"
              step="0.01"
              name={field}
              value={form[field]}
              onChange={handleChange}
              required
            />
          </div>
        ))}
        <div className="button-group">
          <button type="submit">Signal abrufen</button>
          <button type="button" onClick={handleReset}>
            Formular zurücksetzen
          </button>
        </div>
      </form>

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

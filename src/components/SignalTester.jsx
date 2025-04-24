import React, { useState, useEffect } from "react";

export default function SignalTester({ candle }) {
  console.log("SignalTester erhält Candle:", candle);

  const [form, setForm] = useState({
    close: "",
    open: "",
    high: "",
    low: "",
    volume: "",
  });

  const [result, setResult] = useState(null);

  // 👇 Auto-Predict bei Klick auf Chart
  useEffect(() => {
    if (candle) {
      console.log("Auto-Predict für Candle:", candle);
      predictSignal(candle);
    }
  }, [candle]);

  const predictSignal = async (data) => {
    setForm({
      close: data.close,
      open: data.open,
      high: data.high,
      low: data.low,
      volume: data.volume,
    });

    console.log("Erhaltene Candle:", data);

    try {
      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      setResult(result.signal);
    } catch (error) {
      console.error("Fehler bei predict:", error);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          close: parseFloat(form.close),
          open: parseFloat(form.open),
          high: parseFloat(form.high),
          low: parseFloat(form.low),
          volume: parseFloat(form.volume),
        }),
      });

      const data = await response.json();
      setResult(data.signal);
    } catch (error) {
      console.error("Fehler beim Vorhersagen:", error);
      setResult("Fehler");
    }
  };

  return (
    <div className="signal-tester">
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
        <button type="submit">Signal abrufen</button>
      </form>

      {result && (
        <p className="subtitle">
          Ergebnis: <strong>{result}</strong>
        </p>
      )}
    </div>
  );
}

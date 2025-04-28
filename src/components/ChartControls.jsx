import React from "react";

export default function ChartControls({
  symbol,
  setSymbol,
  interval,
  setInterval,
  date,
  setDate,
  activeStrategies,
  toggleStrategy,
}) {
  const symbols = [{ label: "S&P 500 (SPY)", value: "SPY" }];
  const intervals = ["1min", "5min", "15min", "30min", "60min"];

  const strategies = [
    { label: "Hammer", value: "hammer" },
    { label: "Hammer + RSI", value: "hammerPlusRSI" },
    { label: "Shooting Star", value: "shootingStar" },
    { label: "SMA Cross + RSI", value: "smaCrossWithRsi" },
  ];

  return (
    <div className="chart-controls">
      <div>
        <label>Signal-Strategien:</label>
        {strategies.map((s) => (
          <label
            key={s.value}
            style={{ display: "flex", alignItems: "center" }}>
            <input
              type="checkbox"
              checked={activeStrategies.includes(s.value)}
              onChange={() => toggleStrategy(s.value)}
            />
            {s.label}
          </label>
        ))}
      </div>

      <div>
        <label>Symbol:</label>
        <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
          {symbols.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Intervall:</label>
        <select value={interval} onChange={(e) => setInterval(e.target.value)}>
          {intervals.map((int) => (
            <option key={int} value={int}>
              {int}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Datum:</label>
        <input
          type="date"
          value={date}
          max={new Date().toISOString().split("T")[0]}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
    </div>
  );
}

// 📂 src/order/tests/signalTests.js
// Enthält Unit-Tests für Signal-Erkennungsfunktionen (Hammer, Hammer+RSI, SMA Cross)
// Prüft, ob Signal-Algorithmen korrekt Buy/Sell/Hold zurückgeben basierend auf Candle-Daten

import { test, assert } from "../core/testUtils.js";
import { detectHammer } from "../../analysis/signals/detectHammer.js";
import { detectHammerPlusRSI } from "../../analysis/signals/detectHammerPlusRSI.js";
import { detectSmaCrossWithRsi } from "../../analysis/signals/detectSmaCrossWithRsi.js";

// -------------------
// Hammer Tests
// -------------------

test("detectHammer erkennt korrekt einen Hammer Buy", () => {
  const candle = {
    open: 100,
    close: 101,
    high: 102,
    low: 95,
  };
  const result = detectHammer(candle);
  assert(result === "Buy", `Erwartet: Buy, erhalten: ${result}`);
});

test("detectHammer erkennt korrekt einen Hammer Sell", () => {
  const candle = {
    open: 102,
    close: 101,
    high: 106,
    low: 100,
  };
  const result = detectHammer(candle);
  assert(result === "Sell", `Erwartet: Sell, erhalten: ${result}`);
});

test("detectHammer erkennt kein Signal bei neutraler Kerze", () => {
  const candle = {
    open: 100,
    close: 105,
    high: 106,
    low: 99,
  };
  const result = detectHammer(candle);
  assert(result === "Hold", `Erwartet: Hold, erhalten: ${result}`);
});

// ✅ Tests für detectHammerPlusRSI
test("detectHammerPlusRSI erkennt korrekt einen Hammer Buy bei tiefem RSI", () => {
  const candle = {
    open: 100,
    close: 101,
    high: 102,
    low: 95,
    rsi: 40,
  };
  const result = detectHammerPlusRSI(candle);
  assert(result === "Buy", `Erwartet: Buy, erhalten: ${result}`);
});

test("detectHammerPlusRSI erkennt kein Signal bei hohem RSI", () => {
  const candle = {
    open: 100,
    close: 101,
    high: 102,
    low: 95,
    rsi: 70,
  };
  const result = detectHammerPlusRSI(candle);
  assert(result === "Hold", `Erwartet: Hold, erhalten: ${result}`);
});

// ✅ Neue korrekte Tests für detectSmaCrossWithRsi
test("detectSmaCrossWithRsi erkennt korrekt ein Buy-Signal", () => {
  const candle = {
    time: "2025-04-29T14:00:00Z", // 🕒 hinzugefügt für bessere Logs
    sma10: 105,
    sma20: 100,
    rsi: 40, // tief
    close: 106,
  };
  const result = detectSmaCrossWithRsi(candle);
  assert(result === "Buy", `Erwartet: Buy, erhalten: ${result}`);
});

test("detectSmaCrossWithRsi erkennt korrekt ein Sell-Signal", () => {
  const candle = {
    time: "2025-04-29T14:05:00Z",
    sma10: 95,
    sma20: 100,
    rsi: 60, // hoch
    close: 94,
  };
  const result = detectSmaCrossWithRsi(candle);
  assert(result === "Sell", `Erwartet: Sell, erhalten: ${result}`);
});

test("detectSmaCrossWithRsi erkennt korrekt kein Signal bei neutralem RSI", () => {
  const candle = {
    time: "2025-04-29T14:10:00Z",
    sma10: 101,
    sma20: 100,
    rsi: 50, // neutral
    close: 102,
  };
  const result = detectSmaCrossWithRsi(candle);
  assert(result === "Hold", `Erwartet: Hold, erhalten: ${result}`);
});

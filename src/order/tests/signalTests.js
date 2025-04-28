import { test, assert } from "./testUtils.js";
import { detectHammer } from "../../utils/signals/detectHammer.js";
import { detectHammerPlusRSI } from "../../utils/signals/detectHammerPlusRSI.js";
import { detectSmaCrossWithRsi } from "../../utils/signals/detectSmaCrossWithRsi.js";

test("detectHammer erkennt korrekt einen Hammer Buy", () => {
  const candle = {
    open: 100,
    close: 101,
    low: 95,
    high: 102,
  };
  const result = detectHammer(candle);
  assert(result === "Buy", `Erwartet: Buy, erhalten: ${result}`);
});

test("detectHammer erkennt korrekt einen Hammer Sell", () => {
  const candle = {
    open: 102,
    close: 101,
    low: 100,
    high: 106,
  };
  const result = detectHammer(candle);
  assert(result === "Sell", `Erwartet: Sell, erhalten: ${result}`);
});

test("detectHammer erkennt kein Signal bei neutraler Kerze", () => {
  const candle = {
    open: 100,
    close: 105,
    low: 99,
    high: 106,
  };
  const result = detectHammer(candle);
  assert(result === "Hold", `Erwartet: Hold, erhalten: ${result}`);
});

// detectHammerPlusRSI

test("detectHammerPlusRSI erkennt korrekt einen Hammer Buy bei tiefem RSI", () => {
  const candle = {
    open: 100,
    close: 102,
    high: 105,
    low: 95,
    rsi: 30, // Deutlich unter 50, Kaufbereich
  };
  const result = detectHammerPlusRSI(candle);
  assert(result === "Buy", `Erwartet: Buy, erhalten: ${result}`);
});

test("detectHammerPlusRSI erkennt kein Signal bei hohem RSI", () => {
  const candle = {
    open: 100,
    close: 102,
    high: 105,
    low: 95,
    rsi: 70, // Viel zu hoch
  };
  const result = detectHammerPlusRSI(candle);
  assert(result === "Hold", `Erwartet: Hold, erhalten: ${result}`);
});

// SMA Cross + RSI Test

test("detectSmaCrossWithRsi erkennt korrekt Buy-Signal (Kurs über SMA50, tiefer RSI)", () => {
  const candle = {
    close: 105,
    sma50: 100,
    rsi: 40, // Unter 45, also Kaufzone
  };
  const result = detectSmaCrossWithRsi(candle);
  assert(result === "Buy", `Erwartet: Buy, erhalten: ${result}`);
});

test("detectSmaCrossWithRsi erkennt korrekt Sell-Signal (Kurs unter SMA50, hoher RSI)", () => {
  const candle = {
    close: 95,
    sma50: 100,
    rsi: 60, // Über 55, also Verkaufszone
  };
  const result = detectSmaCrossWithRsi(candle);
  assert(result === "Sell", `Erwartet: Sell, erhalten: ${result}`);
});

test("detectSmaCrossWithRsi erkennt korrekt kein Signal (RSI neutral)", () => {
  const candle = {
    close: 100,
    sma50: 100,
    rsi: 50, // Genau dazwischen
  };
  const result = detectSmaCrossWithRsi(candle);
  assert(result === "Hold", `Erwartet: Hold, erhalten: ${result}`);
});

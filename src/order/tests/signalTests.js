import { test, assert } from "./testUtils.js";
import { detectHammer } from "../../utils/signals/detectHammer.js";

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

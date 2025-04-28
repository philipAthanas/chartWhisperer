# Übersicht: Integrierte Trading-Strategien

## 1. Hammer

- Typ: Candlestick Pattern
- Beschreibung: Langer unterer Schatten, kurzer Körper, bullish Signal.
- Filter: Nur Open, Close, High, Low werden betrachtet.
- Standard: RSI nicht nötig.
- Positionserkennung: Sofort nach Candle Close.

## 2. Hammer + RSI

- Typ: Hammer Pattern + Indikator-Filter
- Beschreibung: Hammer wird nur als gültiges Kaufsignal akzeptiert, wenn RSI < 30.
- Standard: RSI-Periode: 14
- Positionserkennung: Nach Candle Close + RSI-Abgleich.

## 3. Shooting Star

- Typ: Candlestick Pattern
- Beschreibung: Umgekehrter Hammer ➔ bearish Signal.
- Filter: Nur Open, Close, High, Low.
- Besonderheit: keine RSI-Filterung.
- Positionserkennung: Sofort nach Candle Close.

## 4. SMA Cross + RSI

- Typ: Moving Average Cross + Indikator
- Beschreibung: Buy-Signal bei SMA(50) > SMA(200) und RSI > 50.
- Standard:
  - SMA50: 50 Perioden
  - SMA200: 200 Perioden
  - RSI: 14 Perioden
- Besonderheit: Kombiniert Trendrichtung (MA) und Momentum (RSI).

---

# Einstellungen / Konfiguration

- SMA50 und SMA200 werden im Frontend berechnet.
- RSI wird ebenfalls lokal im Browser berechnet.
- Alle Berechnungen basieren auf Close-Preis.

# Symbole in ChartJS

- Buy ➔ Grünes aufrechtes Dreieck (▲)
- Hammer Sell ➔ Gedrehtes rotes Dreieck (▼)
- Shooting Star Sell ➔ Roter Kreis (●)
- SMA Cross Sell ➔ Rotes ✖️ (Cross-Symbol)

---

# Hinweise

- Mehrere Strategien können gleichzeitig aktiviert werden.
- Signals werden additiv angezeigt, wenn mehrere Bedingungen passen.
- Tooltip zeigt Kursdetails (Open, High, Low, Close, RSI).

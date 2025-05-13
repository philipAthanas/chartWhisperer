# /analysis – Technische Analyse, Feature-Engineering & Signalerkennung

Dieser Ordner enthält alle Module zur systematischen Auswertung und Vorverarbeitung von Candlestick-Daten. Die Funktionen hier sind **strategieunabhängig** und werden von `analyzeCandles.js` zentral orchestriert.

---

## 🔍 Ziel & Aufgaben

- Bereitstellung wiederverwendbarer **technischer Analysebausteine**
- Vorbereitung von Candle-Daten für:
  - Signalprüfung
  - Strategien
  - Visualisierung
  - späteres Machine Learning
- Trennung von Logik, die das Marktverhalten beschreibt (Signal), von der Strategie-Logik (Was tun?)

---

## 📁 Struktur

### `analyzeCandles.js`

Zentrale Analysefunktion, die:

- über Candles iteriert
- Indikatoren berechnet
- Signale über `detectX()`-Funktionen prüft
- erweiterbar für Feature-Extraktion

---

### `/indicators/`

Mathematisch-technische Indikatoren wie:

- `movingAverageCalculator.js`
- `rsiCalculator.js`

> Werden von Strategien und Signalen verwendet (z. B. SMA, RSI, Volatilität)

---

### `/signals/`

Enthält einfache Muster- oder Zustandserkennungen:

- `detectHammer.js`
- `detectHammerPlusRSI.js`
- `detectDoji.js`
- `detectShootingStar.js`
- `detectSmaCrossWithRsi.js`

> Diese sind keine vollständigen Strategien, sondern **Bausteine**, z. B. für Reversal- oder Momentum-Setups.

---

### `/extractors/`

Feature-Engineering zur Auswertung oder ML-Vorbereitung:

- `candleFeatureExtractor.js` generiert strukturierte Datenreihen (z. B. Trendlänge, Volumenverhältnisse)

---

## 🔄 Datenfluss

```plaintext
Candle-Input
   ↓
analyzeCandles.js
   ↓
/indicators/      → technische Zustände
/signals/         → Matches & Marker
/extractors/      → strukturierte Feature-Sätze
```

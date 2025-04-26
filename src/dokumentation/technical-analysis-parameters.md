# 📊 Technische Analyse Parameter Übersicht

## 1. RSI (Relative Strength Index)

- **Wo im Code:**

  - `src/utils/indicators/rsiCalculator.js`
  - Verwendung: `calculateRSI(closes)` in `BasicChart.jsx`

- **Aktueller Parameter:**

  - RSI Periode: **14**

- **Empfohlene Werte:**
  - 14 (Standard für Tagescharts)
  - Alternativ: 7 (für kurzfristige Zeiträume), 21 (für langfristige Trends)

---

## 2. Hammer Erkennung

- **Wo im Code:**

  - `src/utils/signals/detectHammer.js`
  - Eingesetzt in: `BasicChart.jsx`

- **Aktuelle Test-Einstellung:**

  - Wick/Körper Verhältnis: **≥ 1.5x**

- **Empfohlene Literaturwerte:**
  - Wick mindestens **2x** so lang wie der Körper
  - Kleiner Real Body im unteren Drittel

---

## 3. Shooting Star Erkennung

- **Wo im Code:**

  - `src/utils/signals/detectShootingStar.js`
  - Eingesetzt in: `BasicChart.jsx`

- **Aktuelle Test-Einstellung:**

  - Wick/Körper Verhältnis: **≥ 1.5x**

- **Empfohlene Literaturwerte:**
  - Wick mindestens **2–3x** länger als der Körper
  - Kleiner Real Body am unteren Bereich der Candle

---

## 4. Visualisierung (ChartJS)

- **Wo im Code:**

  - `src/features/VisualSignals.js`

- **Aktuelle Darstellung:**
  - **Buy Signal:** Grünes aufrechtes Dreieck
  - **Sell Signal (Hammer):** Gedrehtes rotes Dreieck
  - **Sell Signal (Shooting Star):** Roter Stern

---

## 5. SignalTester (Frontend)

- **Wo im Code:**

  - `src/components/SignalTester.jsx`

- **Status:**
  - Zeigt alle Felder (`time`, `open`, `high`, `low`, `close`, `volume`, `rsi`, `signal`, `source`)
  - Nur automatische Anzeige (keine manuelle Eingabe mehr!)

---

# 🧠 Empfohlene zentrale Konfiguration (z.B. `technicalAnalysisConfig.js`)

```javascript
// src/config/technicalAnalysisConfig.js

export const rsiConfig = {
  period: 14,
};

export const hammerConfig = {
  wickToBodyRatio: 2.0,
};

export const shootingStarConfig = {
  wickToBodyRatio: 2.0,
};
```

- Vorteil: Alle Parameter an einer Stelle gebündelt. Schnellere Anpassungen für künftige Tests/Livebetrieb.

---

# 📋 Zusammengefasste Tabelle

| Analyse       | Parameter              | Aktuell | Empfohlen |
| ------------- | ---------------------- | ------- | --------- |
| RSI           | Periode                | 14      | 14 (7/21) |
| Hammer        | Wick/Körper Verhältnis | ≥ 1.5x  | ≥ 2.0x    |
| Shooting Star | Wick/Körper Verhältnis | ≥ 1.5x  | ≥ 2.0x    |

---

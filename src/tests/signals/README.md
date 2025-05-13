# /signals – Erkennung technischer Einzelmuster

In diesem Ordner befinden sich Funktionen zur Erkennung **einzelner technischer Signale** wie Candlestick-Patterns oder Indikator-basierter Schwellenwerte.

Diese Signale stellen **keine vollständigen Strategien** dar, sondern werden als **Bausteine innerhalb komplexer Setup-Strategien** verwendet – gemäß dem Ansatz von John Carter (_Mastering the Trade_).

---

## 🔍 Ziel dieses Moduls

- Bereitstellung **modularer Detektoren** für z. B.:

  - Candlestick-Muster (Hammer, Doji, Shooting Star, Engulfing, etc.)
  - Indikator-Zustände (z. B. RSI < 30, SMA-Cross)
  - Volatilitätszustände (z. B. Inside Bar, Narrow Range)

- Trennung von **Signal-Logik** (Was liegt vor?) und **Strategie-Logik** (Was tun wir damit?)

---

## 📁 Strukturbeispiel

```plaintext
/signals/
├── detectHammer.js
├── detectHammerPlusRSI.js
├── detectDoji.js
├── detectShootingStar.js
├── detectSmaCrossWithRsi.js
└── ...
```

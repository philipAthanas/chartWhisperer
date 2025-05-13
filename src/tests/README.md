# /tests – Strukturierte Testsuite für ChartWhisperer

Dieser Ordner enthält **modular organisierte Tests** für alle Kernbereiche der Anwendung. Die Struktur spiegelt bewusst die Projektarchitektur wider, um sauberes Debugging, gezielte Testläufe und eine einfache Erweiterung zu ermöglichen.

---

## 📦 Ordnerstruktur

### `/core/`

Tests für die zentrale Ausführungslogik der App:

- Order-Handling
- Risk-Management
- Trade-Logging
- PnL-/Performance-Logik

Beispiele:

- `orderManager.test.js`
- `tradeLogger.test.js`
- `testUtils.js` (Hilfsfunktionen für Core-Tests)

---

### `/signals/`

Tests für alle **Pattern-Erkennungen & Signal-Detektoren**:

- Einzelne Candlestick-Muster (z. B. Hammer, Doji)
- Kombinationssignale (z. B. SMA-Cross + RSI)
- Validierung über `checkRequiredSignals.js`

---

### `/strategies/` (noch leer)

Vorgesehen für:

- Simulationen einzelner Strategien (`simulateX`)
- Backtest-Logik
- Parameter-Validierung

Empfehlung: Benenne Testdateien wie die Strategie-Module z. B. `gapFadeStrategy.test.js`

---

### `testRunner.js`

Einfacher zentraler Einstiegspunkt für manuelle oder Batch-Tests.
Ziel: kontrolliertes Ausführen von Tests (z. B. per Script oder Console).

---

## ✅ Testprinzipien

- **Modular**: Jeder Test hat einen klaren Bezug zu einem Modul oder Konzept
- **Isoliert**: Tests sollen unabhängig voneinander funktionieren
- **Erweiterbar**: Neue Tests können direkt in passende Ordner einsortiert werden
- **Debugbar**: `console.log()` nur entfernen, wenn klar nachvollziehbar ersetzt

---

## 🧪 To Do

- Weitere Tests für Strategien unter `/strategies/` ergänzen
- ggf. eigene Helper-Datei für Strategietests anlegen (`strategyTestUtils.js`)
- Langfristig: Coverage-Messung einführen

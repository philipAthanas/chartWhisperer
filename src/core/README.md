# /core – Zentrale Ausführungslogik (Execution Engine)

Dieser Ordner enthält alle zentralen Module zur Verwaltung, Ausführung und Auswertung von Intraday-Trades. Die Komponenten hier sind unabhängig von der spezifischen Strategie – sie bilden das **Herzstück des Simulationssystems**.

---

## 🧩 Module im Überblick

| Datei                  | Beschreibung                                                               |
| ---------------------- | -------------------------------------------------------------------------- |
| `orderManager.js`      | Führt Entry- und Exit-Logik aus, verwaltet offene Positionen               |
| `riskManager.js`       | Berechnet Stop-Loss, Positionsgröße, Kapitalallokation                     |
| `trade.js`             | Datenmodell für einzelne Trades                                            |
| `tradeLogger.js`       | Speichert Trades & liefert strukturierte Logs für Reporting                |
| `performanceReport.js` | Aggregiert KPIs: Tages-, Wochen-, Monatsauswertung                         |
| `profitCalculator.js`  | Berechnet Netto-Gewinn/Verlust pro Trade unter Berücksichtigung der Kosten |

---

## 🔄 Datenfluss innerhalb von /core

1. **Strategie** gibt Signal mit Entry/SL/TP zurück
2. `orderManager` verarbeitet Entry & öffnet ggf. Position
3. `riskManager` prüft Größen & SL-Level
4. `trade.js` erzeugt ein strukturiertes Objekt pro Trade
5. `tradeLogger` speichert Trade-Daten
6. `performanceReport` wertet aggregiert aus
7. UI zeigt visuelle oder tabellarische Auswertung

---

## 📌 Ziel von /core

- Unabhängig von konkreten Strategien
- Wiederverwendbar für alle Strategietypen
- Testbar in Isolation
- Erweiterbar um neue Risikomodelle, Slippage, Portfolio-Logik etc.

---

## 🔬 Hinweise zur Nutzung

- Jeder Trade sollte ausschließlich über `orderManager` erstellt werden
- `tradeLogger` kann für Replay oder CSV-Export verwendet werden
- Alle Zahlen gehen standardmäßig von Bruttowerten aus – Kosten ggf. über `tradeCosts` aus `/config/`

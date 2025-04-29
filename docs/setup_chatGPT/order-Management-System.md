# /src/order/

# Überblick: Order-Management System für den TradingBot

Hier werden alle Trades verwaltet: Öffnen, Schließen, Gewinn/Verlust-Berechnung, Testen.

# 1. Haupt-Module

Datei Zweck
trade.js Stellt die Trade-Klasse bereit. Ein einzelner Trade (mit PnL, Open/Close-Status).
orderManager.js Enthält die OrderManager-Klasse. Verwaltet alle offenen und geschlossenen Trades.

# 2. Hilfsfunktionen

Datei Zweck
profitCalculator.js (Optional) Funktion zur externen Berechnung von Profit & Loss (PnL).

# 3. Tests

Datei Zweck
tests/testUtils.js Kleine Test-Engine (Testregistrierung, Assertion, Ausgabe).
tests/testRunner.js Führt alle registrierten Tests automatisch aus.
tests/orderTest.js Enthält alle Unit-Tests für OrderManager und Trade.
tests/runManualOrderTest.js Simuliert manuelles Öffnen/Schließen von Trades (manuelle Tests).

# 4. Wichtige Konzepte

Trade:

- Objekt mit allen Eigenschaften eines Trades (entryPrice, quantity, exitPrice, etc.).

OrderManager:

Öffnet Trades (openTrade)

Schließt Trades (closeTrade)

Berechnet Gesamtgewinn (calculateTotalProfit)

Trennt offene und geschlossene Trades sauber.

Tests:

- Läuft mit purem Node.js (node src/order/tests/testRunner.js).
- Kein Framework nötig (keine Abhängigkeiten).

# 5. ToDo & Erweiterungen

Erweiterung um StopLoss / TakeProfit Logik.

Dynamisches Positionssizing auf Basis Risiko-Management.

Unterstützung für Partielle Schließung von Trades.

Verbindung zu echtem Broker API (z.B. Demo-Trading).

Erweiterte Tests (z.B. Random-Simulationen, Stress-Tests).

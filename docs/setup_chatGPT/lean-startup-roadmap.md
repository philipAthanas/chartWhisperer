# Lean MVP TradingBot – Fokusplan

1. Minimal funktionierender Signal-Bot
   Nur eine aktive Strategie (z.B. Hammer + RSI oder SMA Cross)

Nur Buy/Sell Signale + virtuelles Orderbuch (kein Echtgeld)

Ziel: Der Bot kann entscheiden "jetzt kaufen" oder "jetzt verkaufen".

# 2. Trade-Logger

Trades werden sofort in eine einfache JSON- oder CSV-Datei geschrieben:

Timestamp

Preis

Signal

Aktion (Buy/Sell)

(später: Gewinn/Verlust)

✅ Ziel: Daten sammeln für spätere Analyse oder Machine Learning.

# 3. Risikomanagement Light

Fixe Positionsgröße (z.B. "immer 1% des Kapitals pro Trade")

Simulierter Stop-Loss (z.B. 2% unter Einstiegskurs)

✅ Ziel: Kapitalverluste begrenzen, nicht "All-in" traden.

# 4. Einfache Auswertungen

Am Ende von 20 Trades:

Gewinn/Verlust gesamt

Gewinnrate

Durchschnittlicher Gewinn / Verlust pro Trade

✅ Ziel: Erste echte Leistungsdaten deines Bots.

# 5. Verbindung zu echten Marktdaten (Demo-Modus)

Weiterhin auf Mock-Daten und/oder Live-Kurse (z.B. Alpha Vantage, Binance Testnet, o.ä.)

Noch keine echten Orders senden, nur Kursfeed lesen.

✅ Ziel: Live reagieren, als wäre es schon echtes Trading.

# 6. Automatisierter Trading-Zyklus

Bot beobachtet Kurs

Er erkennt ein Signal

Er loggt eine simulierte Order

Er trackt StopLoss

Er schließt Trades automatisch

✅ Ziel: Kein manuelles Eingreifen mehr notwendig!

# 7. Schnelles Iterieren

Neue Regeln ausprobieren

Parameter (wie RSI-Level) live anpassen

Logging auswerten

Strategie verbessern

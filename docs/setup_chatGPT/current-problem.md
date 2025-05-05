Ein Replay-Tool für Intraday-Handelsstrategien, das Daten simulieren kann, Strategien (z. B. „Hammer“) ausführt, Trades loggt und Ergebnisse inkl. Chart anzeigt.

✅ Aktueller Stand
🔧 Datenbasis (Mock-Daten)
Datei: /src/data/mockIntradayData.js

Enthält 11 vollständige 15-Minuten-Kerzen für den 15.04.2025, inklusive:

realistischer Hammer-Candle (um 10:00 Uhr)

Folgekerzen zur Erfüllung von Take-Profit oder maxHoldBars

alle Kerzen haben datetime, open, high, low, close, volume

🔁 Mock Fetch API
Datei: /src/api/mockFetchIntradayData.js

Funktion: mockFetchIntradayData(symbol, interval, date)

Filtert mockIntradayData nach Datum via dayjs

Gibt korrekt formatierte Candles zurück

🧪 Verwendung im Chart
In BasicChart.jsx wird mockFetchIntradayData erfolgreich verwendet (anstelle echter API)

In TradeReplayer.jsx hingegen wird weiterhin die echte fetchIntradayData() verwendet!

⚙️ Strategie: simulateHammerStrategy()
Führt korrekt die Analyse aus

Öffnet Trades auf erkannte Hammer-Candles

Loggt Trades

Schließt sie per:

SL / TP oder

maxHoldBars

❌ Offenes Problem: Keine Chart-Visualisierung nach Replay
🔍 Beobachtungen:
Die Strategie läuft durch, Trades werden geöffnet & geloggt ✅

Mockdaten werden geladen ✅

Es werden Trades ausgeführt ✅

Aber: Der Chart zeigt keine Daten – weder beim Replay (TradeReplayer) noch automatisch am Ende

🧩 Mögliche Ursachen:
BasicChart wird nur bei onSelectDate() geladen
→ Der Replay selbst übergibt kein Datum, bei dem Chart aktiv gezeigt wird
→ currentChartView.date bleibt null, daher <BasicChart> wird nicht gerendert

BasicChart arbeitet korrekt, aber hat keine onLoad, weil nicht initial geladen
→ Kein visual feedback nach Testlauf

In TradeReplayer.jsx ist weiterhin fetchIntradayData() importiert, nicht die mockFetch...

🛠️ To-do für Weiterarbeit
✅ Technisch notwendig
In TradeReplayer.jsx fetchIntradayData ersetzen durch mockFetchIntradayData

js
Kopieren
Bearbeiten
import { mockFetchIntradayData as fetchIntradayData } from "@/api/mockFetchIntradayData";
Nach erfolgreichem Replay automatisch currentChartView.date setzen:

js
Kopieren
Bearbeiten
setCurrentChartView({ date: "2025-04-15", mode: "day" });
Prüfen, ob BasicChart korrekt geladen wird und ob Chart-Daten ankommen (Konsolen-Log).

🧪 Optional:
mockIntradayData nach Wochenmuster erweitern (KW 16, 2025-04-14 bis 2025-04-18)

Test: andere Strategien, Intervall 5min, Take-Profit-Schwellen anpassen

👨‍💻 Letzte Logs (Beweis für funktionierende Strategieausführung):
plaintext
Kopieren
Bearbeiten
[MockFetch] Loading data for SPY on 2025-04-15
📈 Trade geöffnet: Buy @ 409.65
📝 Trade geloggt: ...
✅ TakeProfit bei 413.03 – PnL: +...
Wenn du willst, kann ich dir noch eine "Checkliste für Bugfix & Übergabe" als Datei exportieren oder ein visuelles Ablaufdiagramm dazu erzeugen. Wäre das hilfreich?

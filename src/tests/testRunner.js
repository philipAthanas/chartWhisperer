// 📂 src/order/tests/testRunner.js
// Führt registrierte Tests per Node.js CLI aus – einfaches Test-Harness für alle Unit- und Strategie-Tests
// ➕ Weitere Testdateien einfach per Import aktivieren

// zum ausführen: node src/order/tests/testRunner.js

import { runTests } from "../tests/core/testUtils.js";
// import "./orderTest.js"; // Nur importieren, damit Tests registriert werden
// import "./signalTests.js";
import "../../strategies/gapFade/tests/gapFadeTest.js";

runTests(); // Jetzt alle registrierten Tests ausführen

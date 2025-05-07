// zum ausführen: node src/order/tests/testRunner.js

import { runTests } from "./testUtils.js";
// import "./orderTest.js"; // Nur importieren, damit Tests registriert werden
// import "./signalTests.js";
import "./gapFadeTest.js";

runTests(); // Jetzt alle registrierten Tests ausführen

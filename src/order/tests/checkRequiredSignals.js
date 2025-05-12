// /order/tests/checkRequiredSignals.js
// Prüft dynamisch, ob alle Signal-Dateien existieren, die von einer Strategie verwendet werden

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function checkRequiredSignalFiles(signalNames) {
  const signalsDir = path.resolve(__dirname, "../../utils/signals");

  const missing = [];

  for (const name of signalNames) {
    const filename = `detect${name.charAt(0).toUpperCase() + name.slice(1)}.js`;
    const filePath = path.join(signalsDir, filename);
    const exists = fs.existsSync(filePath);
    if (!exists) {
      console.warn(`❌ Fehlende Datei: ${filename}`);
      missing.push(filename);
    } else {
      console.log(`✅ Gefunden: ${filename}`);
    }
  }

  if (missing.length) {
    throw new Error(
      `❌ Es fehlen benötigte Signal-Dateien: ${missing.join(", ")}`
    );
  } else {
    console.log("✅ Alle benötigten Signal-Dateien sind vorhanden.");
  }
}

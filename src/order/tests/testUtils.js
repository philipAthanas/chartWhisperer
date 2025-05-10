// 📂 src/order/tests/testUtils.js
// Minimalistisches Testframework für manuelle Unit-Tests im Projekt
// Nutzt `test(name, fn)` zum Registrieren und `runTests()` zur Ausführung
// Ergebnisanzeige mit farbiger CLI-Ausgabe (grün/rot)

const tests = [];

export function test(name, fn) {
  tests.push({ name, fn });
}

export function assert(condition, message) {
  if (!condition) {
    throw new Error(message || "Assertion failed");
  }
}

// Kleine Hilfsfunktionen für Farben
function green(text) {
  return `\x1b[32m${text}\x1b[0m`;
}
function red(text) {
  return `\x1b[31m${text}\x1b[0m`;
}

export async function runTests() {
  console.log("🚀 Starte Tests...\n");

  let passed = 0;
  let failed = 0;

  for (const { name, fn } of tests) {
    try {
      await fn();
      console.log(green(`✅ ${name}`));
      passed++;
    } catch (error) {
      console.error(red(`❌ ${name}`));
      console.error(red(`   ➔ ${error.message}`));
      failed++;
    }
  }

  console.log("\n📋 Zusammenfassung:");
  console.log(green(`   ✅ Bestanden: ${passed}`));
  console.log(red(`   ❌ Fehlgeschlagen: ${failed}`));

  if (failed === 0) {
    console.log(green("\n🎉 Alle Tests bestanden!"));
  } else {
    console.log(red("\n🚨 Einige Tests sind fehlgeschlagen!"));
  }
}

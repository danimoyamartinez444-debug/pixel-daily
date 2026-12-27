// Ejecutar con node tests/calendario.js.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const contexto = vm.createContext({ window: { addEventListener() {} }, setInterval() {} });
for (const archivo of ["js/catalogo-publicado.js", "js/acertijos.js", "js/estadisticas.js", "js/calendario.js"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", archivo), "utf8"), contexto);
}
const ejecutar = codigo => vm.runInContext(codigo, contexto);
assert.equal(ejecutar("diasMesCalendario('2024-02-01').fechas.length"), 29);
assert.equal(ejecutar("diasMesCalendario('2025-02-01').fechas.length"), 28);
assert.equal(ejecutar("diasMesCalendario('2026-12-01').desplazamiento"), 1);
assert.equal(ejecutar("desplazarMesCalendario('2026-12-01', 1)"), "2027-01-01");
assert.equal(ejecutar("desplazarMesCalendario('2027-01-01', -1)"), "2026-12-01");
assert.equal(ejecutar("fechaCalendarioValida('2026-02-30')"), false);
ejecutar(`const estadoPrueba = {
  estadisticas: { normal: { partidas: 4, victorias: 3 }, dificil: { partidas: 1, victorias: 0 } },
  racha: { actual: 2, mejor: 3, ultimoDia: "2026-12-02" },
  diarios: {
    "2026-12-01": { fecha: "2026-12-01", acertijoId: "gato-1", modo: "normal", terminado: true, gano: true, intentos: 2, pistasUsadas: 1 },
    "2026-12-02": { fecha: "2026-12-02", acertijoId: "gato-1", modo: "dificil", terminado: true, gano: false, intentos: 3, pistasUsadas: 0 },
    "2026-12-03": { fecha: "2026-12-03", terminado: false },
    "2026-12-04": { fecha: "2026-12-04", acertijoId: "gato-1", modo: "normal", terminado: true, gano: true, intentos: 1, pistasUsadas: 0 }
  }
};`);
const diarios = ejecutar("diariosCalendario(estadoPrueba, '2026-12-03')");
assert.equal(diarios["2026-12-01"].gano, true);
assert.equal(diarios["2026-12-02"].gano, false);
assert.equal(diarios["2026-12-03"], undefined);
assert.equal(diarios["2026-12-04"], undefined);
const resumen = ejecutar("resumenCalendario(estadoPrueba, '2026-12-03')");
assert.equal(resumen.partidas, 5);
assert.equal(resumen.victorias, 3);
assert.equal(resumen.derrotas, 2);
assert.equal(resumen.porcentaje, 60);
assert.equal(resumen.actual, 2);
assert.equal(ejecutar("resumenCalendario(estadoPrueba, '2026-12-05').actual"), 0);
console.log("Calendario: fechas, años, resultados y resumen correctos.");

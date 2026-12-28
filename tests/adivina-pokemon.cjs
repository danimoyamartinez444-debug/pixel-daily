const assert = require("node:assert/strict");
const juego = require("../js/adivina-pokemon.js");
const catalogo = require("../pokedex/data/catalogo.json");
const ids = catalogo.map(p => p.numero);
assert.equal(ids.length, 151);
assert(juego.acepta("Farfetch'd", " FARFETCH’D "));
assert(juego.acepta("Mr. Mime", "mr mime"));
assert(juego.acepta("Nidoran♀", "Nidoran hembra"));
assert(juego.acepta("Nidoran♂", "Nidoran♂"));
assert(!juego.acepta("Nidoran♀", "Nidoran♂"));
let e = juego.nuevo(ids);
const primero = e.orden[0];
assert.equal(juego.responder(e, "Pikachu", " "), e);
e = juego.responder(e, "Pikachu", "PIKACHU");
assert.equal(e.resultado, "acierto");
assert.deepEqual([e.aciertos, e.jugadas, e.racha, e.mejorRacha], [1, 1, 1, 1]);
assert.equal(juego.responder(e, "Pikachu", "Pikachu"), e);
e = juego.siguiente(e, ids);
for (let i = 1; i <= 5; i++) {
  e = juego.responder(e, "Pikachu", "incorrecto");
  assert.equal(e.fallos, i);
  assert.equal(e.resultado, i === 5 ? "fallo" : null);
}
assert.deepEqual([e.aciertos, e.jugadas, e.racha, e.mejorRacha], [1, 2, 0, 1]);
const vistos = new Set([primero, e.orden[e.posicion]]);
while (e.posicion < 150) {
  e = juego.siguiente(e, ids);
  assert(!vistos.has(e.orden[e.posicion]));
  vistos.add(e.orden[e.posicion]);
  e = juego.responder(e, "Pikachu", "Pikachu");
}
assert.equal(vistos.size, 151);
const ultimo = e.orden[e.posicion];
e = juego.siguiente(e, ids);
assert.notEqual(e.orden[0], ultimo);
assert.equal(e.posicion, 0);
console.log("Adivina Pokémon: respuestas, intentos, estadísticas y ciclo de 151 correctos.");

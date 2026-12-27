// Ejecutar con node tests/pruebas.js. Simula DOM y almacenamiento sin dependencias.
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const ruta = require("node:path");
const raiz = ruta.resolve(__dirname, "..");
const leer = archivo => fs.readFileSync(ruta.join(raiz, archivo), "utf8");
const html = leer("index.html");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, "IDs únicos");
for (const archivo of ["css/estilos.css", "js/acertijos.js", "js/estadisticas.js",
  "js/juego.js", "images/reto1.jpg"]) {
  assert.ok(fs.existsSync(ruta.join(raiz, archivo)), archivo);
}

function cargar(datos, instante, sesion = new Map()) {
  const nodos = new Map();
  function nodo() {
    return {
      style: {}, value: "", textContent: "", disabled: false,
      classList: { add() {}, remove() {} },
      setAttribute() {}, appendChild() {}, replaceChildren() {}, focus() {}, addEventListener() {},
      getContext() {
        return { clearRect() {}, drawImage() {}, imageSmoothingEnabled: false };
      }
    };
  }
  const document = {
    getElementById(id) {
      assert.ok(ids.includes(id), "Elemento inexistente: " + id);
      if (!nodos.has(id)) nodos.set(id, nodo());
      return nodos.get(id);
    },
    createElement: nodo,
    body: nodo()
  };
  class Imagen {
    set src(valor) {
      assert.ok(fs.existsSync(ruta.join(raiz, valor)), "Imagen: " + valor);
      this.onload();
    }
  }
  class Fecha extends Date {
    constructor(...args) { super(...(args.length ? args : [instante])); }
    static now() { return new Date(instante).getTime(); }
  }
  const localStorage = {
    getItem: clave => datos.has(clave) ? datos.get(clave) : null,
    setItem: (clave, valor) => datos.set(clave, String(valor))
  };
  const sessionStorage = {
    getItem: clave => sesion.has(clave) ? sesion.get(clave) : null,
    setItem: (clave, valor) => sesion.set(clave, String(valor))
  };
  const window = {
    matchMedia: () => ({ matches: true }),
    addEventListener() {}
  };
  const contexto = vm.createContext({
    document, window, localStorage, sessionStorage, Image: Imagen, Date: Fecha,
    cancelAnimationFrame() {}, requestAnimationFrame() { return 1; },
    setInterval() {}, setTimeout() {}, clearTimeout() {}, console, navigator: {}
  });
  for (const archivo of ["js/catalogo-publicado.js", "js/acertijos.js", "js/estadisticas.js",
    "js/coleccion.js", "js/juego.js", "js/galeria.js"]) {
    vm.runInContext(leer(archivo), contexto, { filename: archivo });
  }
  return {
    ejecutar: codigo => vm.runInContext(codigo, contexto),
    nodo: id => document.getElementById(id)
  };
}

const datos = new Map([
  ["pixelDailyStatsByMode", JSON.stringify({
    normal: { partidas: 4, victorias: 2, intentosTotales: 5 },
    dificil: { partidas: 1, victorias: 1, intentosTotales: 2 }
  })],
  ["pixelDailyStreak", JSON.stringify({ actual: 2, mejor: 3, ultimoDia: "2026-12-25" })]
]);
const legado = new Map(datos);
let app = cargar(datos, "2026-12-26T23:59:00Z");
assert.equal(datos.get("pixelDailyStatsByMode"), legado.get("pixelDailyStatsByMode"));
assert.equal(datos.get("pixelDailyStreak"), legado.get("pixelDailyStreak"));
const respaldo = JSON.parse(datos.get("pixelDailyLegacyBackupV2"));
assert.equal(respaldo.estadisticas, legado.get("pixelDailyStatsByMode"));
assert.equal(respaldo.racha, legado.get("pixelDailyStreak"));
app.ejecutar("empezarJuego('normal'); usarPista();");
app.nodo("respuesta").value = "perro";
app.ejecutar("comprobar()");
app = cargar(datos, "2026-12-26T23:59:30Z");
app.ejecutar("empezarJuego('normal')");
assert.equal(app.ejecutar("partida.restantes"), 4);
assert.equal(app.ejecutar("partida.pistasUsadas"), 1);
app.nodo("respuesta").value = app.ejecutar("acertijoDelDia(fechaUTC()).respuestas[0]");
app.ejecutar("comprobar()");
assert.equal(app.ejecutar("partida.intentos"), 2);
let estado = JSON.parse(datos.get("pixelDailyOfficialV2"));
assert.equal(estado.estadisticas.normal.partidas, 5);
assert.equal(estado.estadisticas.normal.intentosTotales, 7);
assert.equal(estado.racha.actual, 3);
app = cargar(datos, "2026-12-26T23:59:40Z");
assert.equal(app.nodo("jugarNormal").disabled, true);
assert.equal(app.nodo("jugarDificil").disabled, true);
app.ejecutar("verResultadoDiario()");
assert.equal(app.ejecutar("resultadoFinal.intentos"), 2);
const oficial = datos.get("pixelDailyOfficialV2");
app.ejecutar("volverInicio(); elegirTipo('practica'); empezarJuego('dificil')");
for (let i = 0; i < 3; i++) {
  app.nodo("respuesta").value = "perro";
  app.ejecutar("comprobar()");
}
assert.equal(app.ejecutar("partida.terminado"), true);
assert.equal(datos.get("pixelDailyOfficialV2"), oficial);
app = cargar(datos, "2026-12-27T00:00:00Z");
app.ejecutar("empezarJuego('dificil')");
app.nodo("respuesta").value = app.ejecutar("acertijoDelDia(fechaUTC()).respuestas[0]");
app.ejecutar("comprobar()");
assert.equal(app.ejecutar("partida.intentos"), 1);
estado = JSON.parse(datos.get("pixelDailyOfficialV2"));
assert.equal(estado.estadisticas.dificil.intentosTotales, 3);
assert.equal(estado.racha.actual, 4);
assert.equal(datos.get("pixelDailyStatsByMode"), legado.get("pixelDailyStatsByMode"));
assert.equal(datos.get("pixelDailyStreak"), legado.get("pixelDailyStreak"));
app = cargar(datos, "2026-12-28T00:00:00Z");
app.ejecutar("empezarJuego('normal')");
for (let i = 0; i < 5; i++) {
  app.nodo("respuesta").value = "perro";
  app.ejecutar("comprobar()");
}
estado = JSON.parse(datos.get("pixelDailyOfficialV2"));
assert.equal(estado.diarios["2026-12-28"].gano, false);
assert.equal(estado.diarios["2026-12-28"].intentos, 5);
assert.equal(estado.racha.actual, 5);
assert.equal(estado.estadisticas.normal.intentosTotales, 7);

// Catálogo publicado y calendario.
const catalogo = leer("js/catalogo-publicado.js");
const contextoCatalogo = vm.createContext({});
vm.runInContext(catalogo, contextoCatalogo);
vm.runInContext(leer("js/acertijos.js"), contextoCatalogo);
const consultar = codigo => vm.runInContext(codigo, contextoCatalogo);
assert.equal(consultar("catalogoPublicado.registros.length"), 40);
assert.equal(consultar("new Set(catalogoPublicado.registros.map(r=>r.id)).size"), 40);
for (const r of JSON.parse(JSON.stringify(consultar("catalogoPublicado.registros")))) {
  assert.ok(fs.existsSync(ruta.join(raiz, r.imagen)), r.imagen);
  assert.ok(fs.readFileSync(ruta.join(raiz,r.imagen),"utf8").includes("<svg"));
  assert.ok(r.respuestas.length && r.pistas.length === 2);
  assert.equal(consultar("normalizarRespuesta(" + JSON.stringify(r.respuestas[0].toUpperCase()) + ")"),
    r.respuestas[0].normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase());
}
assert.equal(consultar('acertijoDelDia("2026-12-25").id'),"gato-1");
const dias = Array.from({length:40},(_,i)=>new Date(Date.UTC(2026,11,26+i)).toISOString().slice(0,10));
const idsDia = dias.map(d=>consultar('acertijoDelDia("'+d+'").id'));
assert.equal(new Set(idsDia).size,40);
assert.equal(consultar('acertijoDelDia("2027-02-04").id'),idsDia[0]);
assert.equal(consultar('fechaUTC(new Date("2026-12-31T23:30:00-02:00"))'),"2027-01-01");
assert.equal(consultar('normalizarRespuesta("  BÚHO  ")'),"buho");
const publicado = JSON.parse(catalogo.slice("const catalogoPublicado = ".length).trim().replace(/;$/, ""));
publicado.versiones.push({id:"v2",desde:"2027-01-01",ids:["pez"]});
const futuro = vm.createContext({});
vm.runInContext("const catalogoPublicado = "+JSON.stringify(publicado),futuro);
vm.runInContext(leer("js/acertijos.js"),futuro);
assert.equal(vm.runInContext('acertijoDelDia("2026-12-30").id',futuro),consultar('acertijoDelDia("2026-12-30").id'));
assert.equal(vm.runInContext('acertijoDelDia("2027-01-01").id',futuro),"pez");
console.log("Pruebas correctas: 40 retos, calendario, partidas, práctica y datos anteriores.");

// Continuación desde un diario terminado y recuperación en la misma pestaña.
const datosRondas = new Map(), sesion = new Map();
const fechaRondas = "2026-12-26T12:00:00Z";
let rondas = cargar(datosRondas, fechaRondas, sesion);
const ejecutarRonda = codigo => rondas.ejecutar(codigo);
const responderRonda = respuesta => {
  rondas.nodo("respuesta").value = respuesta;
  ejecutarRonda("comprobar()");
};
ejecutarRonda("empezarJuego('normal')");
const vistos = new Set([ejecutarRonda("partida.acertijoId")]);
assert.equal(rondas.nodo("siguienteReto").hidden, true);
responderRonda(ejecutarRonda("buscarAcertijo(partida.acertijoId).respuestas[0]"));
assert.equal(rondas.nodo("siguienteReto").hidden, false);
const oficialRondas = datosRondas.get("pixelDailyOfficialV2");
ejecutarRonda("siguienteReto(); usarPista()");
assert.equal(ejecutarRonda("tipo"), "practica");
assert.equal(ejecutarRonda("partida.restantes"), 5);
assert.equal(ejecutarRonda("partida.pistasUsadas"), 1);
assert.equal(rondas.nodo("siguienteReto").hidden, true);
let idRonda = ejecutarRonda("partida.acertijoId");
assert.ok(!vistos.has(idRonda));
vistos.add(idRonda);
responderRonda("respuesta incorrecta");
rondas = cargar(datosRondas, fechaRondas, sesion);
assert.equal(ejecutarRonda("partida.acertijoId"), idRonda);
assert.equal(ejecutarRonda("partida.restantes"), 4);
assert.equal(ejecutarRonda("partida.pistasUsadas"), 1);
assert.equal(ejecutarRonda("partida.modo"), "normal");
for (let i = 0; i < 4; i++) responderRonda("respuesta incorrecta");
assert.equal(ejecutarRonda("partida.gano"), false);
assert.equal(rondas.nodo("siguienteReto").hidden, false);
for (let i = 0; i < 38; i++) {
  ejecutarRonda("siguienteReto()");
  idRonda = ejecutarRonda("partida.acertijoId");
  assert.ok(!vistos.has(idRonda), "Sin repeticiones antes de agotar el catálogo");
  vistos.add(idRonda);
  assert.equal(ejecutarRonda("partida.restantes"), 5);
  assert.equal(ejecutarRonda("partida.pistasUsadas"), 0);
  assert.equal(ejecutarRonda("partida.modo"), "normal");
  responderRonda(ejecutarRonda("buscarAcertijo(partida.acertijoId).respuestas[0]"));
}
assert.equal(vistos.size, 40);
ejecutarRonda("siguienteReto()");
assert.notEqual(ejecutarRonda("partida.acertijoId"), idRonda);
assert.equal(datosRondas.get("pixelDailyOfficialV2"), oficialRondas);
ejecutarRonda("volverInicio(); elegirTipo('diario'); empezarJuego('dificil')");
assert.equal(rondas.nodo("jugarDificil").disabled, true);
assert.equal(datosRondas.get("pixelDailyOfficialV2"), oficialRondas);
console.log("Continuación: ciclos, reinicio, recuperación y aislamiento oficial correctos.");

// Colección: una clave independiente, sin desbloqueos por exposición o derrota.
const datosColeccion = new Map(), sesionColeccion = new Map();
let coleccion = cargar(datosColeccion, fechaRondas, sesionColeccion);
const ejecutarColeccion = codigo => coleccion.ejecutar(codigo);
const responderColeccion = respuesta => {
  coleccion.nodo("respuesta").value = respuesta;
  ejecutarColeccion("comprobar()");
};
const aciertoColeccion = () => responderColeccion(ejecutarColeccion("buscarAcertijo(partida.acertijoId).respuestas[0]"));
assert.equal(ejecutarColeccion("resumirColeccion(catalogoPublicado.registros, leerColeccion().descubrimientos).total"), 40);
assert.equal(ejecutarColeccion("resumirColeccion(catalogoPublicado.registros, leerColeccion().descubrimientos).encontrados"), 0);
assert.equal(ejecutarColeccion("resumirColeccion(catalogoPublicado.registros, {}).categorias.map(g=>g.categoria).join(',')"), "animales,comida");
ejecutarColeccion("empezarJuego('dificil')");
const idDiario = ejecutarColeccion("partida.acertijoId");
for (let i = 0; i < 3; i++) responderColeccion("incorrecta");
assert.equal(datosColeccion.has("pixelDailyCollectionV1"), false);
const oficialTrasDerrota = datosColeccion.get("pixelDailyOfficialV2");
ejecutarColeccion("siguienteReto()");
const idExtra = ejecutarColeccion("partida.acertijoId");
aciertoColeccion();
let guardada = JSON.parse(datosColeccion.get("pixelDailyCollectionV1"));
assert.ok(guardada.descubrimientos[idExtra]);
assert.equal(guardada.descubrimientos[idDiario], undefined);
assert.equal(datosColeccion.get("pixelDailyOfficialV2"), oficialTrasDerrota);
ejecutarColeccion("volverInicio(); elegirTipo('practica'); empezarJuego('normal')");
const idPractica = ejecutarColeccion("partida.acertijoId");
aciertoColeccion();
guardada = JSON.parse(datosColeccion.get("pixelDailyCollectionV1"));
assert.ok(guardada.descubrimientos[idPractica]);
assert.equal(datosColeccion.get("pixelDailyOfficialV2"), oficialTrasDerrota);
const primeraFecha = guardada.descubrimientos[idPractica];
assert.equal(ejecutarColeccion("registrarDescubrimiento(" + JSON.stringify(idPractica) + ", new Date('2027-01-01T00:00:00.000Z'))"), "existente");
assert.equal(JSON.parse(datosColeccion.get("pixelDailyCollectionV1")).descubrimientos[idPractica], primeraFecha);
coleccion = cargar(datosColeccion, fechaRondas, sesionColeccion);
assert.equal(ejecutarColeccion("leerColeccion().descubrimientos[" + JSON.stringify(idPractica) + "]"), primeraFecha);
assert.equal(ejecutarColeccion("filtrarColeccion(catalogoPublicado.registros, leerColeccion().descubrimientos, 'descubiertas', '', true).length"), Object.keys(guardada.descubrimientos).length);
assert.equal(ejecutarColeccion("filtrarColeccion(catalogoPublicado.registros, leerColeccion().descubrimientos, 'sin-descubrir', 'comida', false).every(r=>r.categoria==='comida' && !Object.hasOwn(leerColeccion().descubrimientos,r.id))"), true);
assert.equal(ejecutarColeccion("resumirColeccion([...catalogoPublicado.registros, {id:'nuevo',categoria:'objetos',nombre:'Nuevo'}], leerColeccion().descubrimientos).total"), 41);
assert.equal(ejecutarColeccion("resumirColeccion([...catalogoPublicado.registros, {id:'nuevo',categoria:'objetos',nombre:'Nuevo'}], leerColeccion().descubrimientos).encontrados"), Object.keys(guardada.descubrimientos).length);
const datosRecuperacion = new Map([["pixelDailyCollectionV1", JSON.stringify({
  version: 1, descubrimientos: { [idPractica]: primeraFecha, roto: "fecha inválida" }
})]]);
const recuperacion = cargar(datosRecuperacion, fechaRondas);
assert.equal(recuperacion.ejecutar("leerColeccion().recuperar"), true);
assert.equal(recuperacion.ejecutar("registrarDescubrimiento(" + JSON.stringify(idExtra) + ")"), "nuevo");
assert.ok(datosRecuperacion.has("pixelDailyCollectionRecoveryV1"));
assert.equal(recuperacion.ejecutar("leerColeccion().descubrimientos[" + JSON.stringify(idPractica) + "]"), primeraFecha);
const datosDiario = new Map();
const diarioColeccion = cargar(datosDiario, fechaRondas);
diarioColeccion.ejecutar("empezarJuego('normal')");
diarioColeccion.nodo("respuesta").value = diarioColeccion.ejecutar("buscarAcertijo(partida.acertijoId).respuestas[0]");
diarioColeccion.ejecutar("comprobar()");
assert.equal(Object.keys(JSON.parse(datosDiario.get("pixelDailyCollectionV1")).descubrimientos).length, 1);
console.log("Colección: catálogo, filtros, aciertos, derrotas, rondas, persistencia y recuperación correctos.");

// Los datos oficiales ilegibles permanecen intactos y no aparecen como ceros.
const datosInvalidos = new Map([
  ["pixelDailyOfficialV2", "{datos incompletos"],
  ["pixelDailyStatsByMode", JSON.stringify({ normal: { partidas: 4 } })],
  ["pixelDailyStreak", JSON.stringify({ actual: 2, mejor: 3, ultimoDia: "2026-12-25" })]
]);
const originalesInvalidos = new Map(datosInvalidos);
const lecturaFallida = cargar(datosInvalidos, fechaRondas);
assert.match(lecturaFallida.nodo("avisoEstadisticas").textContent, /No se pudieron leer/);
for (const id of ["normalPartidas", "normalVictorias", "normalDerrotas",
  "dificilPorcentaje", "rachaActual", "mejorRacha"]) {
  assert.equal(lecturaFallida.nodo(id).textContent, "—");
}
assert.deepEqual(datosInvalidos, originalesInvalidos);

// Una partida oficial anterior se recupera con sus intentos y pistas.
const datosPrevios = new Map();
let recuperada = cargar(datosPrevios, fechaRondas);
recuperada.ejecutar("empezarJuego('normal'); usarPista()");
recuperada.nodo("respuesta").value = "respuesta incorrecta";
recuperada.ejecutar("comprobar()");
const oficialPrevio = datosPrevios.get("pixelDailyOfficialV2");
recuperada = cargar(datosPrevios, fechaRondas);
recuperada.ejecutar("empezarJuego('normal')");
assert.equal(recuperada.ejecutar("partida.restantes"), 4);
assert.equal(recuperada.ejecutar("partida.pistasUsadas"), 1);
assert.equal(datosPrevios.get("pixelDailyOfficialV2"), oficialPrevio);
console.log("Recuperación: estadísticas ilegibles conservadas y partida oficial restaurada.");

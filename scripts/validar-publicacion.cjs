const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const raiz = path.resolve(__dirname, "..");
const destino = path.join(raiz, "publicacion");
const leer = p => fs.readFileSync(path.join(raiz, p), "utf8");
const catalogo = vm.runInNewContext(leer("js/catalogo-publicado.js") + "\n;catalogoPublicado");
const legado = vm.runInNewContext(leer("js/catalogo-publicado.js") + "\n" + leer("js/acertijos.js") + "\n;legadoGato");
const registros = new Map(catalogo.registros.map(r => [r.id, r]));
assert.equal(registros.size, catalogo.registros.length, "IDs duplicados");
for (const version of catalogo.versiones) {
  for (const id of version.ids) assert.ok(registros.has(id), "ID ausente: " + id);
}
const archivos = new Set(["index.html", "pixel.html", "css/estilos.css", "css/tema.css",
  "css/pokedex-kanto.css", "js/pokedex-kanto.js", "css/adivina-pokemon.css", "js/adivina-pokemon.js",
  "pokedex/data/catalogo.js", "pokedex/data/catalogo.json",
  "js/catalogo-publicado.js", "js/acertijos.js", "js/estadisticas.js", "js/coleccion.js",
  "js/juego.js", "js/galeria.js", "js/calendario.js", "js/navegacion.js"]);
for (const r of [...catalogo.registros, legado]) {
  assert.match(r.imagen, /^images\/[a-zA-Z0-9_./-]+$/);
  assert.ok(!r.imagen.split("/").includes(".."));
  archivos.add(r.imagen);
}
for (const p of archivos) assert.ok(fs.statSync(path.join(raiz, p)).isFile(), "Falta origen: " + p);
if (process.argv.includes("--sincronizar")) {
  assert.ok(fs.statSync(destino).isDirectory(), "La carpeta de publicación debe existir");
  let nuevos = 0, actualizados = 0, iguales = 0;
  for (const p of archivos) {
    const origen = path.join(raiz, p), salida = path.join(destino, p);
    if (!fs.existsSync(salida)) {
      fs.mkdirSync(path.dirname(salida), { recursive: true });
      fs.copyFileSync(origen, salida, fs.constants.COPYFILE_EXCL);
      nuevos++;
    } else if (!fs.readFileSync(origen).equals(fs.readFileSync(salida))) {
      fs.copyFileSync(origen, salida);
      actualizados++;
    } else iguales++;
  }
  console.log(`Sincronización sin borrados: ${nuevos} nuevos, ${actualizados} actualizados, ${iguales} iguales.`);
}
function listar(dir, prefijo = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = prefijo + e.name;
    return e.isDirectory() ? listar(path.join(dir, e.name), p + "/") : [p];
  });
}
const kanto = JSON.parse(leer("pokedex/data/catalogo.json"));
assert.equal(kanto.length, 151, "El catálogo Kanto debe tener 151 registros");
for (const [i, p] of kanto.entries()) {
  assert.equal(p.numero, i + 1, "Orden Kanto incorrecto");
  assert.match(p.ilustracion, /^\d{3}-[a-z0-9-]+\.svg$/);
  archivos.add("pokedex/assets/" + p.ilustracion);
}
for (const p of archivos) assert.ok(fs.statSync(path.join(raiz, p)).isFile(), "Falta origen: " + p);
if (process.argv.includes("--crear")) {
  assert.ok(!fs.existsSync(destino), "El destino ya existe");
  fs.mkdirSync(destino);
  for (const p of archivos) {
    fs.mkdirSync(path.dirname(path.join(destino, p)), { recursive: true });
    fs.copyFileSync(path.join(raiz, p), path.join(destino, p), fs.constants.COPYFILE_EXCL);
  }
}
assert.deepEqual(listar(destino).sort(), [...archivos].sort(), "Inventario distinto");
for (const p of archivos) {
  assert.ok(fs.readFileSync(path.join(raiz, p)).equals(fs.readFileSync(path.join(destino, p))), "Contenido distinto: " + p);
}
for (const p of ["index.html", "pixel.html"]) {
  const html = fs.readFileSync(path.join(destino, p), "utf8");
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const ref = m[1];
    if (ref.startsWith("#")) continue;
    assert.ok(archivos.has(ref), "Referencia HTML ausente: " + ref);
    assert.ok(new URL(ref, "https://example.test/pixel-daily/" + p).pathname.startsWith("/pixel-daily/"));
  }
}
console.log("Publicación verificada: " + archivos.size + " archivos, " + catalogo.versiones.length +
  " versiones, " + catalogo.registros.length + " registros y legado.");


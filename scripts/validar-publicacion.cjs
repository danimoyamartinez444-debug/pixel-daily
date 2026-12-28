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
  "js/catalogo-publicado.js", "js/acertijos.js", "js/estadisticas.js", "js/coleccion.js",
  "js/juego.js", "js/galeria.js", "js/calendario.js", "js/navegacion.js"]);
for (const r of [...catalogo.registros, legado]) {
  assert.match(r.imagen, /^images\/[a-zA-Z0-9_./-]+$/);
  assert.ok(!r.imagen.split("/").includes(".."));
  archivos.add(r.imagen);
}
for (const p of archivos) assert.ok(fs.statSync(path.join(raiz, p)).isFile(), "Falta origen: " + p);
function listar(dir, prefijo = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = prefijo + e.name;
    return e.isDirectory() ? listar(path.join(dir, e.name), p + "/") : [p];
  });
}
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


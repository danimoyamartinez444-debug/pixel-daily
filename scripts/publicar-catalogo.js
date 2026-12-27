const fs = require("node:fs");
const path = require("node:path");
const raiz = path.resolve(__dirname, "..");
const [fecha, ...lotes] = process.argv.slice(2);
if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "") || !lotes.length) throw Error("Uso: node scripts/publicar-catalogo.js AAAA-MM-DD images/catalogo/lote-003/catalogo.json");
const destino = path.join(raiz, "js/catalogo-publicado.js");
const prefijo = "const catalogoPublicado = ";
const anterior = fs.existsSync(destino)
  ? JSON.parse(fs.readFileSync(destino, "utf8").slice(prefijo.length).trim().replace(/;$/, ""))
  : { registros: [], versiones: [] };
if (anterior.versiones.length && fecha <= anterior.versiones.at(-1).desde) throw Error("La fecha debe ser posterior a la última versión.");
const ids = anterior.versiones.length ? [...anterior.versiones.at(-1).ids] : [];
const conocidos = new Set(anterior.registros.map(r => r.id));
for (const lote of lotes) {
  const registros = JSON.parse(fs.readFileSync(path.join(raiz, lote), "utf8"));
  for (const r of registros) {
    if (!r.id || conocidos.has(r.id) || !r.categoria || !r.respuestas?.length ||
        r.pistas?.length !== 2 || !fs.existsSync(path.join(raiz, r.imagen))) throw Error("Registro inválido o duplicado: " + r.id);
    conocidos.add(r.id);
    anterior.registros.push({ ...r, nombre: r.respuestas[0].toLocaleUpperCase("es") });
    ids.push(r.id);
  }
}
anterior.versiones.push({ id: "v" + (anterior.versiones.length + 1), desde: fecha, ids });
fs.writeFileSync(destino, prefijo + JSON.stringify(anterior, null, 2) + ";\n");

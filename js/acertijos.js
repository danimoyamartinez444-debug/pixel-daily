// El gato se conserva para recuperar partidas de la versión original.
const legadoGato = {
  id: "gato-1", imagen: "images/reto1.jpg", categoria: "animales",
  nombre: "GATO", respuestas: ["gato", "gata", "un gato", "una gata"],
  pistas: ["Es un animal doméstico muy popular.", "Suele maullar y tiene bigotes."]
};

function congelarCatalogo(valor) {
  if (valor && typeof valor === "object" && !Object.isFrozen(valor)) {
    Object.values(valor).forEach(congelarCatalogo);
    Object.freeze(valor);
  }
  return valor;
}
congelarCatalogo(catalogoPublicado);
congelarCatalogo(legadoGato);
const porId = new Map(catalogoPublicado.registros.map(r => [r.id, r]));
porId.set(legadoGato.id, legadoGato);

function fechaUTC(ahora = new Date()) {
  return ahora.toISOString().slice(0, 10);
}
function versionEn(fecha) {
  return catalogoPublicado.versiones.filter(v => v.desde <= fecha).at(-1);
}
// Mezcla reproducible de Fisher-Yates. Se calcula una vez por versión.
const ordenes = new Map();
function ordenVersion(version) {
  if (!ordenes.has(version.id)) {
    const ids = [...version.ids];
    let semilla = 2166136261;
    for (const c of version.id) semilla = Math.imul(semilla ^ c.charCodeAt(0), 16777619) >>> 0;
    for (let i = ids.length - 1; i > 0; i--) {
      semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
      const j = Math.floor(semilla / 4294967296 * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    ordenes.set(version.id, ids);
  }
  return ordenes.get(version.id);
}
function acertijoDelDia(fecha) {
  const version = versionEn(fecha);
  if (!version) return legadoGato;
  const dias = Math.floor((Date.parse(fecha + "T00:00:00Z") -
    Date.parse(version.desde + "T00:00:00Z")) / 86400000);
  const orden = ordenVersion(version);
  return porId.get(orden[dias % orden.length]);
}
function buscarAcertijo(id) {
  return porId.get(id) || null;
}
function acertijoPractica(fecha) {
  const version = versionEn(fecha) || catalogoPublicado.versiones[0];
  const diario = acertijoDelDia(fecha);
  const opciones = version.ids.filter(id => id !== diario.id);
  const lista = opciones.length ? opciones : version.ids;
  return porId.get(lista[Math.floor(Math.random() * lista.length)]);
}

// El catálogo vigente define cada ciclo. Al agotarlo se evita repetir
// inmediatamente la última imagen, si existe alguna alternativa.
function elegirAcertijoSesion(fecha, usadas, ultima) {
  const version = versionEn(fecha) || catalogoPublicado.versiones[0];
  const ids = version.ids.filter(id => porId.has(id));
  if (!ids.length) return null;
  let ciclo = usadas.filter(id => ids.includes(id));
  let opciones = ids.filter(id => !ciclo.includes(id));
  if (!opciones.length) {
    ciclo = [];
    opciones = ids.filter(id => id !== ultima);
    if (!opciones.length) opciones = ids;
  }
  const id = opciones[Math.floor(Math.random() * opciones.length)];
  return { acertijo: porId.get(id), usadas: [...ciclo, id] };
}

function normalizarRespuesta(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .trim().replace(/\s+/g, " ");
}

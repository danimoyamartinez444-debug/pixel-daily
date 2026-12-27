// La colección es independiente del estado oficial y de las sesiones de práctica.
const claveColeccion = "pixelDailyCollectionV1";
const claveRespaldoColeccion = "pixelDailyCollectionRecoveryV1";

function fechaDescubrimientoValida(valor) {
  return typeof valor === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(valor) &&
    Number.isFinite(Date.parse(valor)) && new Date(valor).toISOString() === valor;
}

function leerColeccion() {
  const texto = localStorage.getItem(claveColeccion);
  const descubrimientos = Object.create(null);
  if (texto === null) return { descubrimientos, recuperar: false, texto };
  let datos;
  try { datos = JSON.parse(texto); } catch { return { descubrimientos, recuperar: true, texto }; }
  // Una versión desconocida puede pertenecer a una edición más reciente.
  if (datos && Number.isInteger(datos.version) && datos.version !== 1) {
    throw new Error("La colección pertenece a otra versión.");
  }
  const entradas = datos && datos.version === 1 && datos.descubrimientos;
  let recuperar = !entradas || typeof entradas !== "object" || Array.isArray(entradas);
  if (!recuperar) {
    for (const [id, fecha] of Object.entries(entradas)) {
      if (/^[a-z0-9][a-z0-9-]*$/.test(id) && fechaDescubrimientoValida(fecha)) {
        descubrimientos[id] = fecha;
      } else recuperar = true;
    }
  }
  return { descubrimientos, recuperar, texto };
}

// Solo se llama desde comprobar(), después de guardar un acierto válido.
function registrarDescubrimiento(id, ahora = new Date()) {
  if (!catalogoPublicado.registros.some(r => r.id === id)) return "invalido";
  try {
    const estado = leerColeccion();
    if (Object.hasOwn(estado.descubrimientos, id)) return "existente";
    if (estado.recuperar) {
      // Conservar el contenido dañado antes de intentar repararlo.
      const copia = JSON.stringify({ guardadoUTC: ahora.toISOString(), original: estado.texto });
      if (localStorage.getItem(claveRespaldoColeccion) !== null) {
        throw new Error("Ya existe una copia de recuperación.");
      }
      localStorage.setItem(claveRespaldoColeccion, copia);
      if (localStorage.getItem(claveRespaldoColeccion) !== copia) throw new Error("Copia no verificada.");
    }
    estado.descubrimientos[id] = ahora.toISOString();
    localStorage.setItem(claveColeccion, JSON.stringify({
      version: 1, descubrimientos: estado.descubrimientos
    }));
    return "nuevo";
  } catch {
    return "error";
  }
}

function nombreCategoria(categoria) {
  return categoria.charAt(0).toLocaleUpperCase("es") + categoria.slice(1);
}

function resumirColeccion(registros, descubrimientos) {
  const categorias = new Map();
  let encontrados = 0;
  for (const registro of registros) {
    if (!categorias.has(registro.categoria)) {
      categorias.set(registro.categoria, { categoria: registro.categoria, total: 0, encontrados: 0 });
    }
    const grupo = categorias.get(registro.categoria);
    grupo.total++;
    if (Object.hasOwn(descubrimientos, registro.id)) {
      grupo.encontrados++;
      encontrados++;
    }
  }
  const porcentaje = (n, total) => total ? n / total * 100 : 0;
  return {
    total: registros.length, encontrados, porcentaje: porcentaje(encontrados, registros.length),
    categorias: [...categorias.values()].sort((a, b) => a.categoria.localeCompare(b.categoria, "es"))
      .map(g => ({ ...g, porcentaje: porcentaje(g.encontrados, g.total) }))
  };
}

function filtrarColeccion(registros, descubrimientos, filtro, categoria, alfabetico) {
  const resultado = registros.filter(r =>
    (!categoria || r.categoria === categoria) &&
    (filtro === "todas" || (filtro === "descubiertas") === Object.hasOwn(descubrimientos, r.id)));
  if (alfabetico) {
    // Las bloqueadas conservan el orden del catálogo y nunca se ordenan por nombre.
    const abiertas = resultado.filter(r => Object.hasOwn(descubrimientos, r.id))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    let indice = 0;
    return resultado.map(r => Object.hasOwn(descubrimientos, r.id) ? abiertas[indice++] : r);
  }
  return resultado;
}

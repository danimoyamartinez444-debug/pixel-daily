// Las claves antiguas se leen y respaldan. Nunca se escriben.
const clavesPixel = {
  respaldo: "pixelDailyLegacyBackupV2",
  estado: "pixelDailyOfficialV2",
  estadisticas: "pixelDailyStatsByMode",
  racha: "pixelDailyStreak"
};

function estadisticasVacias() {
  return { partidas: 0, victorias: 0, intentosTotales: 0 };
}

function rachaVacia() {
  return { actual: 0, mejor: 0, ultimoDia: "" };
}

function leerJSON(texto, alternativa) {
  if (texto === null) return alternativa;
  return JSON.parse(texto);
}

function validarEstadisticas(datos) {
  return datos && ["partidas", "victorias", "intentosTotales"].every(
    clave => Number.isFinite(datos[clave]) && datos[clave] >= 0
  ) && datos.victorias <= datos.partidas;
}

function validarRacha(datos) {
  return datos && Number.isFinite(datos.actual) && datos.actual >= 0 &&
    Number.isFinite(datos.mejor) && datos.mejor >= 0 &&
    typeof datos.ultimoDia === "string" &&
    (datos.ultimoDia === "" || /^\d{4}-\d{2}-\d{2}$/.test(datos.ultimoDia));
}

function validarEstado(datos) {
  return datos && datos.version === 2 && datos.estadisticas &&
    validarEstadisticas(datos.estadisticas.normal) &&
    validarEstadisticas(datos.estadisticas.dificil) &&
    validarRacha(datos.racha) && datos.diarios && typeof datos.diarios === "object";
}

function iniciarAlmacen() {
  const existente = localStorage.getItem(clavesPixel.estado);
  if (existente !== null) {
    const estado = JSON.parse(existente);
    if (!validarEstado(estado)) throw new Error("Los datos oficiales guardados no son válidos.");
    return estado;
  }

  let respaldoTexto = localStorage.getItem(clavesPixel.respaldo);
  if (respaldoTexto === null) {
    respaldoTexto = JSON.stringify({
      creadoUTC: new Date().toISOString(),
      estadisticas: localStorage.getItem(clavesPixel.estadisticas),
      racha: localStorage.getItem(clavesPixel.racha)
    });
    localStorage.setItem(clavesPixel.respaldo, respaldoTexto);
    if (localStorage.getItem(clavesPixel.respaldo) !== respaldoTexto) {
      throw new Error("No se pudo verificar la copia de seguridad.");
    }
  }

  const respaldo = JSON.parse(respaldoTexto);
  const estadisticas = leerJSON(respaldo.estadisticas, {
    normal: estadisticasVacias(), dificil: estadisticasVacias()
  });
  const racha = leerJSON(respaldo.racha, rachaVacia());
  const estado = { version: 2, estadisticas, racha, diarios: {} };
  if (!validarEstado(estado)) {
    throw new Error("Los datos anteriores necesitan revisión. La copia se conserva.");
  }
  localStorage.setItem(clavesPixel.estado, JSON.stringify(estado));
  return estado;
}

function leerEstado() {
  const estado = JSON.parse(localStorage.getItem(clavesPixel.estado));
  if (!validarEstado(estado)) throw new Error("No se pudieron leer los datos oficiales.");
  return estado;
}

function actualizarEstado(cambio) {
  const estado = leerEstado();
  cambio(estado);
  if (!validarEstado(estado)) throw new Error("Estado oficial no válido.");
  localStorage.setItem(clavesPixel.estado, JSON.stringify(estado));
  return estado;
}

function distanciaUTC(anterior, hoy) {
  return Math.round((Date.parse(hoy + "T00:00:00Z") -
    Date.parse(anterior + "T00:00:00Z")) / 86400000);
}

function registrarFinalOficial(estado, fecha, partida) {
  const datos = estado.estadisticas[partida.modo];
  datos.partidas++;
  if (partida.gano) {
    datos.victorias++;
    datos.intentosTotales += partida.intentos;
  }
  const racha = estado.racha;
  if (racha.ultimoDia !== fecha) {
    racha.actual = racha.ultimoDia && distanciaUTC(racha.ultimoDia, fecha) === 1
      ? racha.actual + 1 : 1;
    racha.ultimoDia = fecha;
    racha.mejor = Math.max(racha.mejor, racha.actual);
  }
}

function pintarEstadisticas(estado, hoy) {
  document.getElementById("avisoEstadisticas").textContent = estado ? "" :
    "No se pudieron leer las estadísticas oficiales. Los datos guardados se conservan.";
  for (const modo of ["normal", "dificil"]) {
    const datos = estado ? estado.estadisticas[modo] : estadisticasVacias();
    const valores = {
      Partidas: datos.partidas,
      Victorias: datos.victorias,
      Derrotas: datos.partidas - datos.victorias,
      Porcentaje: (datos.partidas ? Math.round(datos.victorias / datos.partidas * 100) : 0) + "%",
      Promedio: datos.victorias ? (datos.intentosTotales / datos.victorias).toFixed(1) : "0"
    };
    for (const [nombre, valor] of Object.entries(valores)) {
      document.getElementById(modo + nombre).textContent = estado ? valor : "—";
    }
  }
  const racha = estado ? estado.racha : rachaVacia();
  const distancia = racha.ultimoDia ? distanciaUTC(racha.ultimoDia, hoy) : 0;
  document.getElementById("rachaActual").textContent =
    !estado ? "—" : distancia > 1 || distancia < 0 ? 0 : racha.actual;
  document.getElementById("mejorRacha").textContent = estado ? racha.mejor : "—";
}

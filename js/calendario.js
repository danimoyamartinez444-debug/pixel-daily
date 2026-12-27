// El calendario consulta el estado oficial existente y nunca escribe en él.
function fechaCalendarioValida(fecha) {
  return typeof fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
    Number.isFinite(Date.parse(fecha + "T00:00:00Z")) &&
    new Date(fecha + "T00:00:00Z").toISOString().slice(0, 10) === fecha;
}

function desplazarMesCalendario(mes, paso) {
  const fecha = new Date(mes + "T00:00:00Z");
  fecha.setUTCMonth(fecha.getUTCMonth() + paso, 1);
  return fecha.toISOString().slice(0, 10);
}

function diasMesCalendario(mes) {
  const primero = new Date(mes + "T00:00:00Z");
  const desplazamiento = (primero.getUTCDay() + 6) % 7;
  const fin = new Date(primero);
  fin.setUTCMonth(fin.getUTCMonth() + 1, 0);
  return {
    desplazamiento,
    fechas: Array.from({ length: fin.getUTCDate() }, (_, i) =>
      mes.slice(0, 8) + String(i + 1).padStart(2, "0"))
  };
}

function diariosCalendario(estado, hoy) {
  const diarios = Object.create(null);
  for (const [fecha, partida] of Object.entries(estado.diarios)) {
    if (!fechaCalendarioValida(fecha) || fecha > hoy || !partida ||
      partida.fecha !== fecha || partida.terminado !== true ||
      typeof partida.gano !== "boolean" || typeof partida.acertijoId !== "string" ||
      !["normal", "dificil"].includes(partida.modo) ||
      !Number.isInteger(partida.intentos) || partida.intentos < 1 ||
      !Number.isInteger(partida.pistasUsadas) || partida.pistasUsadas < 0) continue;
    diarios[fecha] = partida;
  }
  return diarios;
}

function resumenCalendario(estado, hoy) {
  if (!estado) return null;
  const partidas = estado.estadisticas.normal.partidas + estado.estadisticas.dificil.partidas;
  const victorias = estado.estadisticas.normal.victorias + estado.estadisticas.dificil.victorias;
  const distancia = estado.racha.ultimoDia ? distanciaUTC(estado.racha.ultimoDia, hoy) : 0;
  return {
    partidas, victorias, derrotas: partidas - victorias,
    porcentaje: partidas ? Math.round(victorias / partidas * 100) : 0,
    mejor: estado.racha.mejor,
    actual: distancia > 1 || distancia < 0 ? 0 : estado.racha.actual
  };
}

let mesCalendario = "";
let fechaSeleccionadaCalendario = "";

function textoFechaCalendario(fecha, opciones) {
  return new Intl.DateTimeFormat("es", { ...opciones, timeZone: "UTC" })
    .format(new Date(fecha + "T00:00:00Z"));
}

function abrirCalendario() {
  const hoy = fechaUTC();
  mesCalendario = hoy.slice(0, 7) + "-01";
  fechaSeleccionadaCalendario = hoy;
  elemento("inicio").classList.remove("active");
  elemento("calendario").classList.add("active");
  pintarCalendario();
  elemento("tituloCalendario").focus();
  window.scrollTo(0, 0);
}

function cerrarCalendario() {
  elemento("calendario").classList.remove("active");
  elemento("inicio").classList.add("active");
  actualizarInicio();
  elemento("abrirCalendario").focus();
  window.scrollTo(0, 0);
}

function cambiarMesCalendario(paso) {
  if (paso !== -1 && paso !== 1) return;
  const siguiente = desplazarMesCalendario(mesCalendario, paso);
  if (siguiente > fechaUTC().slice(0, 7) + "-01" || siguiente < "0001-01-01") return;
  mesCalendario = siguiente;
  fechaSeleccionadaCalendario = siguiente;
  pintarCalendario();
}

function seleccionarDiaCalendario(fecha) {
  if (!fechaCalendarioValida(fecha) || fecha > fechaUTC() ||
    fecha.slice(0, 7) !== mesCalendario.slice(0, 7)) return;
  fechaSeleccionadaCalendario = fecha;
  pintarCalendario();
  elemento("dia-" + fecha).focus();
}

function nodoCalendario(tipoNodo, clase, texto) {
  const nodo = document.createElement(tipoNodo);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

function pintarCalendario() {
  const hoy = fechaUTC();
  let estado = null;
  try {
    if (almacenDisponible) estado = leerEstado();
  } catch {}
  elemento("avisoCalendario").textContent = estado
    ? "Solo se muestran partidas oficiales terminadas que conservan un registro diario. Las estadísticas anteriores pueden incluir días sin ficha."
    : "No se pudo leer el historial oficial. Los datos guardados se conservan.";
  const resumen = resumenCalendario(estado, hoy);
  const panel = elemento("resumenCalendario");
  panel.replaceChildren();
  for (const [etiqueta, valor] of [
    ["Jugados", resumen?.partidas], ["Victorias", resumen?.victorias],
    ["Derrotas", resumen?.derrotas], ["Victorias %", resumen ? resumen.porcentaje + "%" : null],
    ["Mejor racha", resumen?.mejor], ["Racha actual", resumen?.actual]
  ]) {
    const tarjeta = nodoCalendario("div", "dato-calendario");
    tarjeta.append(nodoCalendario("strong", "", valor ?? "—"), nodoCalendario("span", "", etiqueta));
    panel.appendChild(tarjeta);
  }
  elemento("mesCalendario").textContent = textoFechaCalendario(mesCalendario, { month: "long", year: "numeric" });
  elemento("mesAnterior").disabled = mesCalendario <= "0001-01-01";
  elemento("mesSiguiente").disabled = mesCalendario >= hoy.slice(0, 7) + "-01";
  const diarios = estado ? diariosCalendario(estado, hoy) : Object.create(null);
  const rejilla = elemento("diasCalendario");
  rejilla.replaceChildren();
  const { desplazamiento, fechas } = diasMesCalendario(mesCalendario);
  for (let i = 0; i < desplazamiento; i++) {
    const espacio = nodoCalendario("span", "hueco-calendario");
    espacio.setAttribute("aria-hidden", "true");
    rejilla.appendChild(espacio);
  }
  for (const fecha of fechas) {
    const partidaDia = diarios[fecha];
    const resultado = partidaDia ? (partidaDia.gano ? "ganado" : "perdido") : "sin-datos";
    const futuro = fecha > hoy;
    const boton = nodoCalendario("button", "dia-calendario " + (futuro ? "futuro" : resultado), String(Number(fecha.slice(-2))));
    boton.type = "button";
    boton.id = "dia-" + fecha;
    boton.disabled = futuro;
    if (fecha === hoy) {
      boton.classList.add("hoy");
      boton.setAttribute("aria-current", "date");
    }
    boton.setAttribute("aria-pressed", String(fecha === fechaSeleccionadaCalendario));
    boton.setAttribute("aria-label", textoFechaCalendario(fecha, { dateStyle: "full" }) + " · " +
      (futuro ? "Fecha futura" : partidaDia ? (partidaDia.gano ? "Victoria" : "Derrota") : "Sin registro"));
    boton.addEventListener("click", () => seleccionarDiaCalendario(fecha));
    rejilla.appendChild(boton);
  }
  pintarFichaCalendario(diarios[fechaSeleccionadaCalendario], fechaSeleccionadaCalendario);
}

function pintarFichaCalendario(partidaDia, fecha) {
  const ficha = elemento("fichaCalendario");
  ficha.replaceChildren(nodoCalendario("h2", "", "FICHA DEL DÍA"),
    nodoCalendario("p", "fecha-ficha-calendario", textoFechaCalendario(fecha, { dateStyle: "full" })));
  if (!partidaDia) {
    ficha.appendChild(nodoCalendario("p", "", "No hay una partida oficial registrada para este día."));
    return;
  }
  const acertijo = buscarAcertijo(partidaDia.acertijoId);
  if (acertijo) {
    const imagen = nodoCalendario("img", "imagen-ficha-calendario");
    imagen.src = acertijo.imagen;
    imagen.alt = "Imagen del reto " + partidaDia.acertijoId;
    ficha.appendChild(imagen);
  }
  const datos = nodoCalendario("dl", "datos-ficha-calendario");
  for (const [titulo, valor] of [
    ["ID del reto", partidaDia.acertijoId],
    ["Respuesta correcta", acertijo ? acertijo.nombre : "Imagen y respuesta no disponibles"],
    ["Resultado", partidaDia.gano ? "Victoria" : "Derrota"],
    ["Intentos utilizados", partidaDia.intentos],
    ["Dificultad", partidaDia.modo === "normal" ? "Normal" : "Difícil"],
    ["Pistas utilizadas", partidaDia.pistasUsadas]
  ]) {
    datos.append(nodoCalendario("dt", "", titulo), nodoCalendario("dd", "", String(valor)));
  }
  ficha.appendChild(datos);
}

// Mantener la vista al día si cambia el estado en otra pestaña o llega la medianoche UTC.
let ultimoDiaCalendario = fechaUTC();
window.addEventListener("storage", () => {
  if (elemento("calendario").classList.contains("active")) pintarCalendario();
});
setInterval(() => {
  const hoy = fechaUTC();
  if (hoy === ultimoDiaCalendario) return;
  ultimoDiaCalendario = hoy;
  if (elemento("calendario").classList.contains("active")) pintarCalendario();
}, 15000);

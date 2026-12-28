/* COMPARTIR RESULTADO */

function crearTextoCompartir() {
  if (!resultadoFinal) return "";

  const { gano, intentos, maxIntentos, modo } = resultadoFinal;

  let cuadrícula = "";

  for (let i = 1; i <= maxIntentos; i++) {
    if (gano && i === intentos) {
      cuadrícula += "🟩 ";
    } else if (i <= intentos) {
      cuadrícula += "⬜ ";
    } else {
      cuadrícula += "⬛ ";
    }
  }

  const estado = gano
    ? "🎉 ¡Lo he descubierto!"
    : "💫 ¡Lo intentaré de nuevo!";

  const nombreModo = modo === "dificil" ? "DIFÍCIL" : "NORMAL";

  return (
    "PIXEL DAILY 🟦\n" +
    (resultadoFinal.tipo === "practica" ? "Práctica" : "Diario " + resultadoFinal.fecha) + "\n" +
    "Modo: " + nombreModo + "\n" +
    estado + "\n" +
    "Intentos: " + intentos + "/" + maxIntentos + "\n\n" +
    cuadrícula.trim() + "\n\n" +
    "¿Puedes descubrirlo?"
  );
}

async function copiarTexto(texto) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch (error) {}
  }

  const temporal = document.createElement("textarea");

  temporal.value = texto;
  temporal.setAttribute("readonly", "");
  temporal.style.position = "fixed";
  temporal.style.left = "-9999px";
  temporal.style.top = "0";

  document.body.appendChild(temporal);
  temporal.select();

  let copiado = false;

  try {
    copiado = document.execCommand("copy");
  } catch (error) {
    copiado = false;
  }

  temporal.remove();

  return copiado;
}

async function compartirResultado() {
  if (!resultadoFinal) return;

  const texto = crearTextoCompartir();
  const boton = document.getElementById("compartirResultado");
  const mensaje = document.getElementById("mensajeCompartir");

  boton.disabled = true;
  mensaje.textContent = "";

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Mi resultado de PIXEL DAILY",
        text: texto
      });

      mensaje.textContent = "¡Resultado compartido!";
      boton.disabled = false;
      return;

    } catch (error) {
      if (error.name === "AbortError") {
        boton.disabled = false;
        return;
      }
    }
  }

  const copiado = await copiarTexto(texto);

  if (copiado) {
    mensaje.textContent =
      "¡Resultado copiado! Ya puedes pegarlo donde quieras.";
  } else {
    mensaje.textContent =
      "No se pudo copiar automáticamente. Inténtalo desde otro navegador.";
  }

  boton.disabled = false;
}

/* CONFETI */

function lanzarConfeti() {
  const simbolos = ["✦", "★", "◆", "🎉", "✨"];

  for (let i = 0; i < 35; i++) {
    const pieza = document.createElement("span");
    pieza.className = "confeti";

    pieza.textContent =
      simbolos[Math.floor(Math.random() * simbolos.length)];

    pieza.style.left = Math.random() * 100 + "vw";
    pieza.style.animationDelay = Math.random() * 0.8 + "s";

    document.body.appendChild(pieza);

    setTimeout(() => pieza.remove(), 3500);
  }
}


// Fondo decorativo con pocos elementos y sin actividad si se reduce el movimiento.
function iniciarFondoAnimado() {
  const fondo = document.getElementById("fondoAnimado");
  if (!fondo || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const figuras = ["✦", "◆", "☁", "★", "●", "✧"];
  for (let i = 0; i < 14; i++) {
    const figura = document.createElement("span");
    figura.className = "falling-item";
    figura.textContent = figuras[i % figuras.length];
    figura.style.left = (i * 7.1 + 1) + "%";
    figura.style.animationDuration = (14 + i % 5 * 2) + "s";
    figura.style.animationDelay = (-i * 2.3) + "s";
    figura.style.fontSize = (12 + i % 4 * 3) + "px";
    fondo.appendChild(figura);
  }
}

iniciarFondoAnimado();

/* PARTIDAS */
const configuracion = {
  normal: { intentos: 5, pistas: 2, tamaños: [8, 15, 30, 65, 150, 300], nombre: "MODO NORMAL" },
  dificil: { intentos: 3, pistas: 0, tamaños: [5, 15, 60, 300], nombre: "MODO DIFÍCIL" }
};
// Todas las vistas comparten el mismo documento y el estado de la partida.
function mostrarPantalla(id) {
  for (const vista of ["inicio", "seleccion", "juego", "coleccion", "kanto", "calendario", "estadisticas", "reglas"]) {
    elemento(vista).classList.remove("active");
  }
  elemento(id).classList.add("active");
  if (window.pixelNavegacion) window.pixelNavegacion.registrar(id);
}

function irASeccion(id) {
  if (!["inicio", "seleccion", "coleccion", "kanto", "calendario", "estadisticas", "reglas"].includes(id)) return;
  if (elemento("juego").classList.contains("active")) volverInicio();
  if (id === "coleccion") return abrirColeccion();
  if (id === "calendario") return abrirCalendario();
  if (id === "kanto") return abrirKanto();
  if (id === "inicio" || id === "estadisticas" || id === "seleccion") actualizarInicio();
  mostrarPantalla(id);
  const titulo = { inicio: "tituloInicio", seleccion: "tituloSeleccion", estadisticas: "tituloEstadisticas", reglas: "tituloReglas" }[id];
  elemento(titulo).focus();
  window.scrollTo?.(0, 0);
}
const elemento = id => document.getElementById(id);
const canvas = elemento("lienzo");
const ctx = canvas.getContext("2d");
let tipo = "diario";
let partida = null;
let fechaPartida = "";
let resultadoFinal = null;
let imagenActual = null;
let sesionImagen = 0;
let animacion = 0;
let almacenDisponible = false;
let sesionDisponible = true;
const claveSesion = "pixelDailyPracticeSessionV1";
let sesionPractica = { usadas: [], ultima: null, partida: null, activa: false };

function cargarSesionPractica() {
  try {
    const texto = sessionStorage.getItem(claveSesion);
    if (!texto) return;
    const datos = JSON.parse(texto);
    if (Array.isArray(datos.usadas) && datos.usadas.every(id => typeof id === "string")) {
      sesionPractica = datos;
    }
  } catch (error) {
    mostrarAviso("No se pudo recuperar la sesión de práctica.");
  }
}

function guardarSesionPractica() {
  try {
    sessionStorage.setItem(claveSesion, JSON.stringify(sesionPractica));
    sesionDisponible = true;
  } catch (error) {
    sesionDisponible = false;
  }
}

function registrarVistaOficial(id) {
  const version = versionEn(fechaUTC()) || catalogoPublicado.versiones[0];
  if (!sesionPractica.usadas.includes(id)) {
    if (sesionPractica.usadas.filter(x => version.ids.includes(x)).length >= version.ids.length) {
      sesionPractica.usadas = [];
    }
    sesionPractica.usadas.push(id);
  }
  sesionPractica.ultima = id;
  sesionPractica.activa = false;
  guardarSesionPractica();
}

function iniciarPractica(modo) {
  const hoy = fechaUTC();
  const seleccion = elegirAcertijoSesion(hoy, sesionPractica.usadas, sesionPractica.ultima);
  if (!seleccion) return;
  sesionPractica.usadas = seleccion.usadas;
  sesionPractica.ultima = seleccion.acertijo.id;
  sesionPractica.partida = nuevaPartida(modo, hoy, seleccion.acertijo);
  sesionPractica.activa = true;
  guardarSesionPractica();
  abrirPartida(sesionPractica.partida, hoy, "practica", true);
}

function siguienteReto() {
  if (!partida || !partida.terminado) return;
  iniciarPractica(partida.modo);
}

function mostrarAviso(texto) {
  elemento("avisoAlmacen").textContent = texto;
}

function elegirTipo(nuevoTipo) {
  tipo = nuevoTipo;
  actualizarInicio();
}

function actualizarInicio() {
  const hoy = fechaUTC();
  let estado = null;
  if (almacenDisponible) {
    try {
      estado = leerEstado();
    } catch (error) {
      almacenDisponible = false;
      mostrarAviso("No se pudieron leer los datos oficiales. La práctica sigue disponible.");
    }
  }
  pintarEstadisticas(estado, hoy);
  const diaria = estado && estado.diarios[hoy];
  elemento("elegirDiario").setAttribute("aria-pressed", String(tipo === "diario"));
  elemento("elegirPractica").setAttribute("aria-pressed", String(tipo === "practica"));
  const botones = { normal: elemento("jugarNormal"), dificil: elemento("jugarDificil") };
  for (const modo of ["normal", "dificil"]) {
    const bloqueado = tipo === "diario" &&
      (!almacenDisponible || !!(diaria && (diaria.terminado || diaria.modo !== modo)));
    botones[modo].disabled = bloqueado;
    botones[modo].textContent = tipo === "diario" && diaria && !diaria.terminado && diaria.modo === modo
      ? "CONTINUAR " + (modo === "normal" ? "NORMAL" : "DIFÍCIL")
      : "JUGAR " + (modo === "normal" ? "NORMAL" : "DIFÍCIL");
  }
  elemento("verDiario").hidden = !(tipo === "diario" && diaria && diaria.terminado);
  const siguiente = new Date();
  siguiente.setUTCHours(24, 0, 0, 0);
  const minutos = Math.max(0, Math.ceil((siguiente - Date.now()) / 60000));
  elemento("estadoDiario").textContent = tipo === "practica"
    ? "Práctica ilimitada · No modifica tus estadísticas oficiales."
    : "Reto " + hoy + " UTC · " +
      (!almacenDisponible ? "Guardado oficial no disponible." :
        diaria ? (diaria.terminado ? "Completado." : "Partida en curso.") : "Disponible.") +
      " Próximo reto en " + Math.floor(minutos / 60) + " h " + (minutos % 60) + " min.";
}

function nuevaPartida(modo, fecha, acertijo) {
  return {
    fecha, acertijoId: acertijo.id, modo,
    restantes: configuracion[modo].intentos,
    pistasUsadas: 0, terminado: false, gano: null, intentos: 0
  };
}

function empezarJuego(modo) {
  if (!configuracion[modo]) return;
  const hoy = fechaUTC();
  if (tipo === "diario") {
    if (!almacenDisponible) return;
    try {
      const estado = actualizarEstado(datos => {
        const previa = datos.diarios[hoy];
        if (previa) {
          if (previa.terminado || previa.modo !== modo) throw new Error("La partida diaria ya existe.");
        } else {
          datos.diarios[hoy] = nuevaPartida(modo, hoy, acertijoDelDia(hoy));
        }
      });
      abrirPartida(estado.diarios[hoy], hoy, "diario");
    } catch (error) {
      mostrarAviso("No se pudo abrir la partida diaria. " + error.message);
      actualizarInicio();
    }
  } else {
    const guardada = sesionPractica.partida;
    if (guardada && !guardada.terminado && guardada.modo === modo && buscarAcertijo(guardada.acertijoId)) {
      sesionPractica.activa = true;
      guardarSesionPractica();
      abrirPartida(guardada, guardada.fecha, "practica");
    } else {
      iniciarPractica(modo);
    }
  }
}

function verResultadoDiario() {
  try {
    const hoy = fechaUTC();
    const guardada = leerEstado().diarios[hoy];
    if (guardada && guardada.terminado) abrirPartida(guardada, hoy, "diario");
    else actualizarInicio();
  } catch (error) {
    mostrarAviso("No se pudo recuperar el resultado diario.");
  }
}

function abrirPartida(datos, fecha, tipoPartida, nuevaRonda = false) {
  const acertijo = buscarAcertijo(datos.acertijoId);
  if (!acertijo || !configuracion[datos.modo]) {
    mostrarAviso("El acertijo guardado no está disponible.");
    return;
  }
  tipo = tipoPartida;
  if (tipo === "diario") registrarVistaOficial(datos.acertijoId);
  partida = JSON.parse(JSON.stringify(datos));
  fechaPartida = fecha;
  resultadoFinal = null;
  imagenActual = null;
  cancelAnimationFrame(animacion);
  const token = ++sesionImagen;
  mostrarPantalla("juego");
  window.scrollTo?.(0, 0);
  elemento("modoActual").textContent = (tipo === "diario" ? "DIARIO · " : "PRÁCTICA · ") +
    configuracion[partida.modo].nombre;
  elemento("modoActual").className = partida.modo === "dificil" ? "mode-label hard" : "mode-label";
  elemento("avisoRonda").textContent = tipo === "practica" && !sesionDisponible
    ? "No se puede guardar la práctica al recargar."
    : nuevaRonda ? "✦ NUEVO RETO DE PRÁCTICA ✦" : "";
  elemento("respuesta").value = "";
  elemento("mensaje").textContent = "";
  elemento("mensajeCompartir").textContent = "";
  elemento("resultado").style.display = "none";
  elemento("siguienteReto").hidden = true;
  elemento("volverJugar").style.display = "none";
  elemento("compartirResultado").style.display = "none";
  elemento("compartirResultado").disabled = false;
  canvas.classList.remove("revelado", "entrada-ronda");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  elemento("cargaImagen").textContent = "Cargando imagen…";
  pintarPartida();
  const imagen = new Image();
  imagen.onload = () => {
    if (token !== sesionImagen) return;
    imagenActual = imagen;
    elemento("cargaImagen").textContent = "";
    if (partida.terminado) dibujarCompleta();
    else dibujar(configuracion[partida.modo].intentos - partida.restantes);
    if (nuevaRonda) canvas.classList.add("entrada-ronda");
    pintarPartida();
    if (!partida.terminado) elemento("respuesta").focus();
  };
  imagen.onerror = () => {
    if (token !== sesionImagen) return;
    elemento("cargaImagen").textContent = "No se pudo cargar la imagen: " + acertijo.imagen;
    pintarPartida();
  };
  imagen.src = acertijo.imagen;
}

function pintarPartida() {
  if (!partida) return;
  const ajustes = configuracion[partida.modo];
  const usadas = ajustes.intentos - partida.restantes;
  elemento("intentos").textContent = "INTENTOS RESTANTES: " + partida.restantes;
  const puntos = elemento("puntos");
  puntos.replaceChildren();
  for (let i = 0; i < ajustes.intentos; i++) {
    const punto = document.createElement("div");
    punto.className = "dot" + (i < usadas ? " used" : "");
    puntos.appendChild(punto);
  }
  elemento("respuesta").disabled = partida.terminado || !imagenActual;
  elemento("comprobar").disabled = partida.terminado || !imagenActual;
  const boton = elemento("botonPista");
  boton.style.display = ajustes.pistas ? "block" : "none";
  boton.disabled = partida.terminado || partida.pistasUsadas >= ajustes.pistas;
  boton.textContent = partida.pistasUsadas >= ajustes.pistas ? "PISTAS AGOTADAS" : "💡 CONSEGUIR PISTA";
  const pistas = buscarAcertijo(partida.acertijoId).pistas.slice(0, partida.pistasUsadas);
  elemento("textoPista").style.display = pistas.length ? "block" : "none";
  elemento("textoPista").textContent = pistas.map((p, i) => "💡 PISTA " + (i + 1) + ": " + p).join(" ");
  if (partida.terminado) mostrarResultadoGuardado();
}

function dibujar(nivel) {
  if (!imagenActual || !partida) return;
  const tamaños = configuracion[partida.modo].tamaños;
  const tamaño = tamaños[Math.min(nivel, tamaños.length - 1)];
  dibujarTamano(tamaño);
}

function dibujarTamano(tamaño) {
  if (!imagenActual) return;
  const temporal = document.createElement("canvas");
  temporal.width = temporal.height = tamaño;
  temporal.getContext("2d").drawImage(imagenActual, 0, 0, tamaño, tamaño);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(temporal, 0, 0, canvas.width, canvas.height);
}

function dibujarCompleta() {
  if (!imagenActual) return;
  ctx.imageSmoothingEnabled = true;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imagenActual, 0, 0, canvas.width, canvas.height);
}

function revelarImagen() {
  cancelAnimationFrame(animacion);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    dibujarCompleta();
    return;
  }
  const token = sesionImagen;
  let inicio = null;
  function avanzar(tiempo) {
    if (token !== sesionImagen) return;
    if (inicio === null) inicio = tiempo;
    const progreso = Math.min(1, (tiempo - inicio) / 800);
    if (progreso < 1) {
      dibujarTamano(Math.round(8 + 292 * progreso));
      animacion = requestAnimationFrame(avanzar);
    } else {
      dibujarCompleta();
      canvas.classList.add("revelado");
    }
  }
  animacion = requestAnimationFrame(avanzar);
}

function volverInicio() {
  ++sesionImagen;
  cancelAnimationFrame(animacion);
  partida = null;
  imagenActual = null;
  resultadoFinal = null;
  if (tipo === "practica") {
    sesionPractica.activa = false;
    guardarSesionPractica();
  }
  mostrarPantalla("inicio");
  actualizarInicio();
}

function fechaVigente() {
  if (tipo === "diario" && fechaPartida !== fechaUTC()) {
    volverInicio();
    mostrarAviso("Ha comenzado un nuevo reto UTC.");
    return false;
  }
  return true;
}

// Compara la versión guardada antes de aplicar cada acción para evitar
// que una pestaña con una partida desactualizada sobrescriba otra.
function guardarAccion(nueva) {
  if (tipo === "diario") {
    try {
      actualizarEstado(estado => {
        if (fechaPartida !== fechaUTC() ||
          JSON.stringify(estado.diarios[fechaPartida]) !== JSON.stringify(partida)) {
          throw new Error("La partida cambió en otra pestaña o cambió la fecha.");
        }
        estado.diarios[fechaPartida] = nueva;
        if (nueva.terminado) registrarFinalOficial(estado, fechaPartida, nueva);
      });
    } catch (error) {
      elemento("mensaje").textContent = "No se pudo guardar. Vuelve al inicio para recuperar la partida. " + error.message;
      return false;
    }
  } else {
    sesionPractica.partida = nueva;
    sesionPractica.activa = true;
    guardarSesionPractica();
  }
  partida = nueva;
  return true;
}

function usarPista() {
  if (!partida || !fechaVigente() || partida.terminado ||
    partida.pistasUsadas >= configuracion[partida.modo].pistas) return;
  const nueva = { ...partida, pistasUsadas: partida.pistasUsadas + 1 };
  if (guardarAccion(nueva)) pintarPartida();
}

function comprobar() {
  if (!partida || !imagenActual || partida.terminado || !fechaVigente()) return;
  const respuesta = normalizarRespuesta(elemento("respuesta").value);
  if (!respuesta) {
    elemento("mensaje").textContent = "Escribe una respuesta primero.";
    return;
  }
  const acertijo = buscarAcertijo(partida.acertijoId);
  const gano = acertijo.respuestas.some(r => normalizarRespuesta(r) === respuesta);
  const restantes = partida.restantes - 1;
  const nueva = {
    ...partida, restantes,
    intentos: configuracion[partida.modo].intentos - restantes,
    terminado: gano || restantes === 0,
    gano: gano ? true : restantes === 0 ? false : null
  };
  if (!guardarAccion(nueva)) return;
  if (gano) mostrarDescubrimiento(registrarDescubrimiento(acertijo.id), acertijo.id);
  elemento("respuesta").value = "";
  if (partida.terminado) {
    elemento("mensaje").textContent = gano ? "¡CORRECTO!" : "¡SE ACABARON LOS INTENTOS!";
    pintarPartida();
    if (gano && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) lanzarConfeti();
    revelarImagen();
  } else {
    elemento("mensaje").textContent = "¡NO ES CORRECTO! Vuelve a intentarlo.";
    pintarPartida();
    dibujar(partida.intentos);
    elemento("respuesta").focus();
  }
}

function mostrarResultadoGuardado() {
  const acertijo = buscarAcertijo(partida.acertijoId);
  elemento("resultado").style.display = "block";
  elemento("resultado").className = partida.gano ? "victoria" : "derrota";
  elemento("tituloResultado").textContent = partida.gano ? "🎉 ¡LO HAS DESCUBIERTO!" : "💫 ¡BUEN INTENTO!";
  elemento("textoResultado").textContent = partida.gano
    ? "¡Enhorabuena! Has encontrado la respuesta. Aquí tienes la imagen completa."
    : "La respuesta era " + acertijo.nombre + ". Aquí tienes la imagen completa.";
  resultadoFinal = {
    gano: partida.gano, intentos: partida.intentos,
    maxIntentos: configuracion[partida.modo].intentos,
    modo: partida.modo, tipo, fecha: fechaPartida
  };
  elemento("volverJugar").style.display = "inline-block";
  elemento("siguienteReto").hidden = false;
  elemento("compartirResultado").style.display = "block";
}

try {
  iniciarAlmacen();
  almacenDisponible = true;
} catch (error) {
  mostrarAviso("No se pudo preparar el guardado oficial. Los datos antiguos se conservan. " + error.message);
}
actualizarInicio();
cargarSesionPractica();
if (sesionPractica.activa && sesionPractica.partida &&
  buscarAcertijo(sesionPractica.partida.acertijoId) && configuracion[sesionPractica.partida.modo]) {
  abrirPartida(sesionPractica.partida, sesionPractica.partida.fecha, "practica");
}
setInterval(() => {
  if (partida && tipo === "diario" && fechaPartida !== fechaUTC()) fechaVigente();
  if (!partida) actualizarInicio();
}, 15000);
window.addEventListener("storage", () => {
  if (!partida) actualizarInicio();
});

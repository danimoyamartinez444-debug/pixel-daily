// Juego independiente de PIXEL DAILY y de los registros manuales de la Pokédex.
(() => {
  const clave = "pixelDailyAdivinaPokemonV1";
  const normalizar = valor => String(valor).normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/♀/g, "f").replace(/♂/g, "m").replace(/[^a-z0-9]/g, "");
  function acepta(nombre, respuesta) {
    const entrada = normalizar(respuesta);
    const principal = normalizar(nombre);
    const alias = {
      nidoranf: ["nidoranhembra", "nidoranfemale"],
      nidoranm: ["nidoranmacho", "nidoranmale"],
      mrmime: ["mistermime", "mrmimo", "señormimo"],
      farfetchd: []
    };
    return !!entrada && (entrada === principal ||
      (alias[principal] || []).some(a => normalizar(a) === entrada));
  }
  function mezclar(ids, azar = Math.random) {
    const copia = [...ids];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }
  function nuevo(ids, azar = Math.random) {
    return { version: 1, orden: mezclar(ids, azar), posicion: 0, fallos: 0,
      resultado: null, aciertos: 0, jugadas: 0, racha: 0, mejorRacha: 0 };
  }
  function responder(estado, nombre, respuesta) {
    if (estado.resultado || !normalizar(respuesta)) return estado;
    const e = { ...estado };
    if (acepta(nombre, respuesta)) {
      e.resultado = "acierto";
      e.aciertos++;
      e.racha++;
      e.mejorRacha = Math.max(e.mejorRacha, e.racha);
      e.jugadas++;
    } else {
      e.fallos++;
      if (e.fallos === 5) {
        e.resultado = "fallo";
        e.racha = 0;
        e.jugadas++;
      }
    }
    return e;
  }
  function siguiente(estado, ids, azar = Math.random) {
    if (!estado.resultado) return estado;
    const e = { ...estado, posicion: estado.posicion + 1, fallos: 0, resultado: null };
    if (e.posicion >= ids.length) {
      const ultimo = estado.orden[estado.posicion];
      e.orden = mezclar(ids, azar);
      if (e.orden.length > 1 && e.orden[0] === ultimo) {
        [e.orden[0], e.orden[1]] = [e.orden[1], e.orden[0]];
      }
      e.posicion = 0;
    }
    return e;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { normalizar, acepta, mezclar, nuevo, responder, siguiente };
    return;
  }
  const $ = id => document.getElementById(id);
  const catalogo = window.POKEDEX;
  const ids = catalogo.map(p => p.numero);
  const porId = new Map(catalogo.map(p => [p.numero, p]));
  let estado = null, disponible = true, carga = 0, imagen = null;
  function validar(e) {
    return e && e.version === 1 && Array.isArray(e.orden) &&
      e.orden.length === ids.length && new Set(e.orden).size === ids.length &&
      e.orden.every(id => porId.has(id)) &&
      Number.isInteger(e.posicion) && e.posicion >= 0 && e.posicion < ids.length &&
      Number.isInteger(e.fallos) && e.fallos >= 0 && e.fallos <= 5 &&
      [null, "acierto", "fallo"].includes(e.resultado) &&
      (e.resultado === "fallo" ? e.fallos === 5 : e.fallos < 5) &&
      [e.aciertos, e.jugadas, e.racha, e.mejorRacha].every(n => Number.isSafeInteger(n) && n >= 0) &&
      e.aciertos <= e.jugadas && e.racha <= e.mejorRacha && e.mejorRacha <= e.aciertos;
  }
  function leer() {
    try {
      const bruto = localStorage.getItem(clave);
      if (!bruto) return nuevo(ids);
      const e = JSON.parse(bruto);
      if (!validar(e)) throw Error("Formato desconocido");
      return e;
    } catch {
      disponible = false;
      $("guardadoAdivina").textContent = "No se pudo leer el progreso. Esta sesión será temporal.";
      return nuevo(ids);
    }
  }
  function guardar() {
    if (!disponible) return;
    try { localStorage.setItem(clave, JSON.stringify(estado)); }
    catch {
      disponible = false;
      $("guardadoAdivina").textContent = "No se pudo guardar el progreso. Esta sesión será temporal.";
    }
  }
  const actual = () => porId.get(estado.orden[estado.posicion]);
  function dibujar() {
    if (!imagen || !estado) return;
    const canvas = $("imagenAdivina"), ctx = canvas.getContext("2d");
    const resolucion = estado.resultado ? 256 : [12, 20, 32, 48, 80][estado.fallos];
    const mini = document.createElement("canvas");
    mini.width = mini.height = resolucion;
    const m = mini.getContext("2d");
    m.drawImage(imagen, 0, 0, resolucion, resolucion);
    ctx.clearRect(0, 0, 256, 256);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mini, 0, 0, 256, 256);
  }
  function cargarImagen() {
    const turno = ++carga;
    imagen = null;
    const ctx = $("imagenAdivina").getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    const img = new Image();
    img.onload = () => { if (turno === carga) { imagen = img; dibujar(); } };
    img.onerror = () => {
      if (turno === carga) $("mensajeAdivina").textContent = "No se pudo cargar la ilustración.";
    };
    img.src = "pokedex/assets/" + actual().ilustracion;
  }
  function renderizar() {
    const p = actual(), terminado = !!estado.resultado;
    $("pistaAdivina").textContent = "Pista · Tipo: " + p.tipos.join(" / ");
    $("intentosAdivina").textContent = "Intentos restantes · " + (5 - estado.fallos - (estado.resultado === "acierto" ? 1 : 0)) + " / 5";
    $("formAdivina").hidden = terminado;
    $("siguienteAdivina").hidden = !terminado;
    $("pantallaAdivina").classList.toggle("victoria", estado.resultado === "acierto");
    $("imagenAdivina").setAttribute("aria-label", terminado ? "Ilustración de " + p.nombre : "Pokémon pixelado por descubrir");
    $("mensajeAdivina").textContent = terminado
      ? (estado.resultado === "acierto" ? "¡Victoria! " : "Se acabaron los intentos. Era ") + p.nombre + (estado.resultado === "acierto" ? " es la respuesta." : ".")
      : estado.fallos ? "Respuesta incorrecta. Inténtalo de nuevo." : "";
    $("aciertosAdivina").textContent = estado.aciertos;
    $("jugadasAdivina").textContent = estado.jugadas;
    $("porcentajeAdivina").textContent = (estado.jugadas ? Math.round(100 * estado.aciertos / estado.jugadas) : 0) + " %";
    $("rachaAdivina").textContent = estado.mejorRacha;
    dibujar();
  }
  $("abrirAdivinaPokemon").addEventListener("click", () => {
    if (!estado) { estado = leer(); guardar(); }
    renderizar();
    cargarImagen();
    $("adivinaPokemon").showModal();
    (estado.resultado ? $("siguienteAdivina") : $("respuestaAdivina")).focus();
  });
  $("volverAdivina").addEventListener("click", () => $("adivinaPokemon").close());
  $("adivinaPokemon").addEventListener("close", () => $("abrirAdivinaPokemon").focus());
  $("formAdivina").addEventListener("submit", e => {
    e.preventDefault();
    const campo = $("respuestaAdivina");
    if (!normalizar(campo.value)) { campo.focus(); return; }
    estado = responder(estado, actual().nombre, campo.value);
    campo.value = "";
    guardar();
    renderizar();
    if (estado.resultado) $("siguienteAdivina").focus(); else campo.focus();
  });
  $("siguienteAdivina").addEventListener("click", () => {
    estado = siguiente(estado, ids);
    guardar();
    renderizar();
    cargarImagen();
    $("respuestaAdivina").focus();
  });
})();

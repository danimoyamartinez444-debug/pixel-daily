// Colección manual e independiente de las partidas y de Mi colección.
(() => {
  const clave = "pixelDailyKantoV1";
  const $ = id => document.getElementById(id);
  const catalogo = window.POKEDEX;
  const normalizar = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const numero = n => String(n).padStart(3, "0");
  let conseguidos = new Set(), seleccion = null, origen = null;
  function leer() {
    try {
      const texto = localStorage.getItem(clave);
      if (!texto) return new Set();
      const datos = JSON.parse(texto);
      if (datos.version !== 1 || !Array.isArray(datos.conseguidos)) throw Error("Formato desconocido");
      return new Set(datos.conseguidos.filter(n => Number.isInteger(n) && n >= 1 && n <= catalogo.length));
    } catch {
      $("avisoKanto").textContent = "No se pudo leer el progreso guardado. Los cambios de esta sesión serán temporales.";
      return null;
    }
  }
  let guardadoDisponible = true;
  const inicial = leer();
  if (inicial === null) guardadoDisponible = false; else conseguidos = inicial;
  function guardar() {
    if (!guardadoDisponible) return;
    try {
      localStorage.setItem(clave, JSON.stringify({ version: 1, conseguidos: [...conseguidos].sort((a,b) => a-b) }));
    } catch {
      guardadoDisponible = false;
      $("avisoKanto").textContent = "No se pudo guardar el progreso. Los cambios de esta sesión serán temporales.";
    }
  }
  function crear(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
  }
  function renderizar() {
    $("cuentaKanto").textContent = conseguidos.size + " / " + catalogo.length;
    $("pendientesKanto").textContent = (catalogo.length - conseguidos.size) + " pendientes";
    $("progresoKanto").value = conseguidos.size;
    const consulta = normalizar($("buscarKanto").value.trim().replace(/^#/, ""));
    const tipo = $("tipoKanto").value, estado = $("estadoKanto").value;
    const visibles = catalogo.filter(p =>
      (!consulta || (/^\d+$/.test(consulta) ? p.numero === Number(consulta) : normalizar(p.nombre).includes(consulta))) &&
      (!tipo || p.tipos.includes(tipo)) &&
      (estado === "todos" || conseguidos.has(p.numero) === (estado === "si")));
    $("resultadoKanto").textContent = visibles.length + " de " + catalogo.length + " registros";
    const fragmento = document.createDocumentFragment();
    for (const p of visibles) {
      const conseguido = conseguidos.has(p.numero);
      const tarjeta = crear("button", "tarjeta-kanto" + (conseguido ? " conseguido" : ""));
      tarjeta.type = "button";
      tarjeta.dataset.numero = p.numero;
      const imagen = crear("img");
      imagen.src = "pokedex/assets/" + p.ilustracion;
      imagen.alt = "";
      imagen.loading = "lazy";
      imagen.decoding = "async";
      tarjeta.append(imagen, crear("span", "numero-kanto", "#" + numero(p.numero)),
        crear("strong", "", p.nombre), crear("span", "tipos-kanto", p.tipos.join(" / ")),
        crear("span", "estado-kanto", conseguido ? "✓ Conseguido" : "○ Pendiente"));
      tarjeta.addEventListener("click", () => abrirFicha(p, tarjeta));
      fragmento.append(tarjeta);
    }
    $("rejillaKanto").replaceChildren(fragmento);
  }
  function actualizarFicha() {
    if (!seleccion) return;
    $("marcarKanto").textContent = conseguidos.has(seleccion.numero) ? "Marcar pendiente" : "Marcar conseguido";
  }
  function abrirFicha(p, tarjeta) {
    seleccion = p;
    origen = tarjeta;
    $("imagenKanto").src = "pokedex/assets/" + p.ilustracion;
    $("imagenKanto").alt = "Ilustración de " + p.nombre;
    $("numeroKanto").textContent = "#" + numero(p.numero);
    $("nombreKanto").textContent = p.nombre;
    $("tiposKanto").textContent = p.tipos.join(" / ");
    actualizarFicha();
    $("fichaKanto").showModal();
  }
  $("cerrarFichaKanto").addEventListener("click", () => $("fichaKanto").close());
  $("marcarKanto").addEventListener("click", () => {
    if (!seleccion) return;
    const n = seleccion.numero;
    if (conseguidos.has(n)) conseguidos.delete(n); else conseguidos.add(n);
    guardar();
    renderizar();
    actualizarFicha();
    $("avisoKanto").textContent = seleccion.nombre + (conseguidos.has(n) ? " marcado como conseguido." : " marcado como pendiente.") +
      (guardadoDisponible ? "" : " El cambio es temporal.");
  });
  $("fichaKanto").addEventListener("close", () => {
    const n = seleccion?.numero;
    seleccion = null;
    if (origen?.isConnected) origen.focus();
    else ($("rejillaKanto").querySelector('[data-numero="' + n + '"]') || $("buscarKanto")).focus();
    origen = null;
  });
  for (const t of [...new Set(catalogo.flatMap(p => p.tipos))].sort((a,b) => a.localeCompare(b, "es"))) {
    const opcion = crear("option", "", t);
    opcion.value = t;
    $("tipoKanto").append(opcion);
  }
  $("buscarKanto").addEventListener("input", renderizar);
  $("tipoKanto").addEventListener("change", renderizar);
  $("estadoKanto").addEventListener("change", renderizar);
  window.addEventListener("storage", e => {
    if (e.key !== clave && e.key !== null) return;
    const nuevo = leer();
    if (nuevo !== null) { conseguidos = nuevo; renderizar(); actualizarFicha(); }
  });
  window.abrirKanto = () => {
    mostrarPantalla("kanto");
    renderizar();
    $("tituloKanto").focus();
    window.scrollTo(0, 0);
  };
})();

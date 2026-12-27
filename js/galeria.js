const tamanoPaginaColeccion = 24;
let paginaColeccion = 0;
let tarjetaAnterior = null;
let temporizadorDescubrimiento;
let ultimoDescubrimiento = null;

function mostrarDescubrimiento(estado, id) {
  const aviso = document.getElementById("avisoDescubrimiento");
  if (estado === "error") {
    aviso.textContent = "No se pudo guardar el descubrimiento. Revisa el almacenamiento del navegador.";
  } else if (estado === "nuevo") {
    ultimoDescubrimiento = id;
    aviso.textContent = "✦ ¡NUEVO DESCUBRIMIENTO! Has añadido una nueva imagen a tu colección.";
  } else return;
  aviso.classList.add("visible");
  clearTimeout(temporizadorDescubrimiento);
  temporizadorDescubrimiento = setTimeout(() => {
    aviso.classList.remove("visible");
    aviso.textContent = "";
  }, 5500);
}

function crearElementoColeccion(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

function abrirColeccion() {
  paginaColeccion = 0;
  document.getElementById("filtroColeccion").value = "todas";
  document.getElementById("categoriaColeccion").value = "";
  document.getElementById("ordenColeccion").checked = false;
  document.getElementById("inicio").classList.remove("active");
  document.getElementById("coleccion").classList.add("active");
  renderizarColeccion();
  document.getElementById("tituloColeccion").focus();
  window.scrollTo(0, 0);
}

function cerrarColeccion() {
  document.getElementById("coleccion").classList.remove("active");
  document.getElementById("inicio").classList.add("active");
  actualizarInicio();
  document.getElementById("abrirColeccion").focus();
  window.scrollTo(0, 0);
}

function cambiarFiltrosColeccion() {
  paginaColeccion = 0;
  renderizarColeccion();
}

function cambiarPaginaColeccion(paso) {
  paginaColeccion += paso;
  renderizarColeccion();
  document.getElementById("rejillaColeccion").scrollIntoView({ block: "start" });
}

function crearTarjetaColeccion(registro, fecha) {
  const tarjeta = crearElementoColeccion(fecha ? "button" : "div", "tarjeta-coleccion");
  const arte = crearElementoColeccion("div", "arte-coleccion");
  if (fecha) {
    tarjeta.type = "button";
    tarjeta.classList.add("descubierta");
    if (registro.id === ultimoDescubrimiento) tarjeta.classList.add("reciente");
    const imagen = document.createElement("img");
    imagen.src = registro.imagen;
    imagen.alt = "";
    imagen.loading = "lazy";
    imagen.decoding = "async";
    arte.appendChild(imagen);
    tarjeta.appendChild(arte);
    tarjeta.appendChild(crearElementoColeccion("strong", "", registro.nombre));
    tarjeta.appendChild(crearElementoColeccion("span", "meta-coleccion", "✓ " + nombreCategoria(registro.categoria)));
    tarjeta.addEventListener("click", () => abrirFichaColeccion(registro, fecha, tarjeta));
  } else {
    tarjeta.classList.add("bloqueada");
    const simbolo = crearElementoColeccion("span", "candado-coleccion", "▦");
    simbolo.setAttribute("aria-hidden", "true");
    arte.appendChild(simbolo);
    tarjeta.appendChild(arte);
    tarjeta.appendChild(crearElementoColeccion("strong", "", "???"));
    tarjeta.appendChild(crearElementoColeccion("span", "meta-coleccion", "Sin descubrir"));
  }
  return tarjeta;
}

function renderizarColeccion() {
  const obtener = id => document.getElementById(id);
  const aviso = obtener("avisoColeccion");
  let descubrimientos = Object.create(null);
  aviso.textContent = "";
  try {
    const estado = leerColeccion();
    descubrimientos = estado.descubrimientos;
    if (estado.recuperar) aviso.textContent = "Hay datos dañados. Se muestran los descubrimientos recuperables.";
  } catch {
    aviso.textContent = "No se pudo leer la colección guardada.";
  }
  const registros = catalogoPublicado.registros;
  const resumen = resumirColeccion(registros, descubrimientos);
  const porcentaje = n => n.toLocaleString("es", { maximumFractionDigits: 1 }) + " %";
  obtener("cuentaColeccion").textContent = resumen.encontrados + " / " + resumen.total + " descubiertas · " + porcentaje(resumen.porcentaje);
  obtener("progresoColeccion").value = resumen.porcentaje;
  const selector = obtener("categoriaColeccion");
  const seleccion = selector.value;
  selector.replaceChildren();
  const opcion = (valor, texto) => {
    const nodo = document.createElement("option");
    nodo.value = valor;
    nodo.textContent = texto;
    selector.appendChild(nodo);
  };
  opcion("", "Todas las categorías");
  for (const grupo of resumen.categorias) opcion(grupo.categoria, nombreCategoria(grupo.categoria));
  selector.value = resumen.categorias.some(g => g.categoria === seleccion) ? seleccion : "";
  const grupos = obtener("categoriasResumen");
  grupos.replaceChildren();
  for (const grupo of resumen.categorias) {
    grupos.appendChild(crearElementoColeccion("p", "resumen-categoria",
      nombreCategoria(grupo.categoria) + " · " + grupo.encontrados + " / " + grupo.total + " · " + porcentaje(grupo.porcentaje)));
  }
  const filtrados = filtrarColeccion(registros, descubrimientos, obtener("filtroColeccion").value,
    selector.value, obtener("ordenColeccion").checked);
  const paginas = Math.max(1, Math.ceil(filtrados.length / tamanoPaginaColeccion));
  paginaColeccion = Math.max(0, Math.min(paginaColeccion, paginas - 1));
  const visibles = filtrados.slice(paginaColeccion * tamanoPaginaColeccion, (paginaColeccion + 1) * tamanoPaginaColeccion);
  const rejilla = obtener("rejillaColeccion");
  rejilla.replaceChildren();
  const secciones = new Map();
  for (const registro of visibles) {
    if (!secciones.has(registro.categoria)) {
      const seccion = crearElementoColeccion("section", "grupo-coleccion");
      seccion.appendChild(crearElementoColeccion("h2", "", nombreCategoria(registro.categoria)));
      const cuadricula = crearElementoColeccion("div", "cuadricula-coleccion");
      seccion.appendChild(cuadricula);
      rejilla.appendChild(seccion);
      secciones.set(registro.categoria, cuadricula);
    }
    secciones.get(registro.categoria).appendChild(crearTarjetaColeccion(registro, descubrimientos[registro.id]));
  }
  if (!visibles.length) rejilla.appendChild(crearElementoColeccion("p", "", "No hay imágenes para estos filtros."));
  obtener("paginasColeccion").textContent = "Página " + (paginaColeccion + 1) + " de " + paginas;
  obtener("anteriorColeccion").disabled = paginaColeccion === 0;
  obtener("siguienteColeccion").disabled = paginaColeccion === paginas - 1;
  obtener("paginacionColeccion").hidden = paginas <= 1;
}

function abrirFichaColeccion(registro, fecha, tarjeta) {
  tarjetaAnterior = tarjeta;
  document.getElementById("imagenFicha").src = registro.imagen;
  document.getElementById("nombreFicha").textContent = registro.nombre;
  document.getElementById("categoriaFicha").textContent = "Categoría · " + nombreCategoria(registro.categoria);
  document.getElementById("fechaFicha").textContent = "✓ Descubierta el " +
    new Date(fecha).toLocaleDateString("es", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }) + " (UTC)";
  document.getElementById("fichaColeccion").showModal();
}

function cerrarFichaColeccion() {
  document.getElementById("fichaColeccion").close();
}

document.getElementById("fichaColeccion").addEventListener("close", () => {
  if (tarjetaAnterior && tarjetaAnterior.isConnected) tarjetaAnterior.focus();
  tarjetaAnterior = null;
});

window.addEventListener("storage", evento => {
  if ((evento.key === claveColeccion || evento.key === null) &&
    document.getElementById("coleccion").classList.contains("active")) {
    const ficha = document.getElementById("fichaColeccion");
    if (ficha.open) ficha.close();
    renderizarColeccion();
  }
});

// Las rutas usan fragmentos para funcionar también en GitHub Pages.
(() => {
  const rutas = {
    inicio: "inicio", seleccion: "jugar", juego: "partida",
    coleccion: "coleccion", kanto: "pokedex-kanto", calendario: "calendario",
    estadisticas: "estadisticas", reglas: "como-jugar"
  };
  let aplicando = false;
  const leerRuta = () => Object.keys(rutas).find(id => "#" + rutas[id] === location.hash) || "inicio";
  function registrar(id) {
    if (aplicando) return;
    const hash = "#" + rutas[id];
    if (location.hash !== hash) history.pushState(null, "", hash);
  }
  function aplicarRuta() {
    aplicando = true;
    try {
      const destino = leerRuta();
      if (destino === "juego" && partida) {
        mostrarPantalla("juego");
      } else {
        const vista = destino === "juego" ? "seleccion" : destino;
        irASeccion(vista);
        if (destino === "juego") history.replaceState(null, "", "#jugar");
      }
    } finally {
      aplicando = false;
    }
  }
  window.pixelNavegacion = { registrar };
  window.addEventListener("popstate", aplicarRuta);
  window.addEventListener("hashchange", aplicarRuta);
  if (partida && (!location.hash || location.hash === "#partida")) {
    history.replaceState(null, "", "#partida");
  } else {
    aplicarRuta();
  }
})();

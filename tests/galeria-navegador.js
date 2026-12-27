// Ejecutar con node tests/galeria-navegador.js. Requiere Microsoft Edge y Node 22+.
const http = require("node:http"), fs = require("node:fs"), path = require("node:path");
const os = require("node:os"), cp = require("node:child_process"), assert = require("node:assert/strict");
const raiz = path.resolve(__dirname, "..");
const edge = [process.env.EDGE_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(p => p && fs.existsSync(p));
if (!edge) throw Error("No se encontró Edge. Define EDGE_PATH con su ruta.");
const servidor = http.createServer((req, res) => {
  const nombre = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const archivo = path.resolve(raiz, "." + (nombre === "/" ? "/index.html" : nombre));
  if (!archivo.startsWith(raiz + path.sep)) return res.writeHead(403).end();
  try {
    const contenido = fs.readFileSync(archivo);
    res.setHeader("Content-Type", { ".html": "text/html", ".js": "text/javascript",
      ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg" }[path.extname(archivo)] || "application/octet-stream");
    res.end(contenido);
  } catch { res.writeHead(404).end(); }
});
const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  await new Promise(resolve => servidor.listen(0, "127.0.0.1", resolve));
  const perfil = fs.mkdtempSync(path.join(__dirname, "pixel-edge-"));
  const proceso = cp.spawn(edge, ["--headless", "--disable-gpu", "--remote-debugging-port=0",
    "--user-data-dir=" + perfil, "about:blank"], { stdio: "ignore", windowsHide: true });
  let ws;
  try {
    let puerto;
    for (let i = 0; i < 100; i++) {
      try { puerto = Number(fs.readFileSync(path.join(perfil, "DevToolsActivePort"), "utf8").split("\n")[0]); break; } catch {}
      await esperar(150);
    }
    if (!puerto) throw Error("Edge no inició su conexión de pruebas.");
    const paginas = await (await fetch("http://127.0.0.1:" + puerto + "/json/list")).json();
    ws = new WebSocket(paginas.find(p => p.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let id = 0;
    const pendientes = new Map();
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (pendientes.has(m.id)) { pendientes.get(m.id)(m); pendientes.delete(m.id); }
    };
    const enviar = (method, params = {}) => new Promise(resolve => {
      const n = ++id; pendientes.set(n, resolve); ws.send(JSON.stringify({ id: n, method, params }));
    });
    const evaluar = async expression => {
      const m = await enviar("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (m.result?.exceptionDetails) throw Error(JSON.stringify(m.result.exceptionDetails));
      return m.result?.result?.value;
    };
    const esperarCondicion = async expresion => {
      for (let i = 0; i < 100; i++) {
        try { if (await evaluar(expresion)) return; } catch {}
        await esperar(100);
      }
      throw Error("Tiempo agotado: " + expresion);
    };
    const captura = async nombre => {
      const m = await enviar("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(__dirname, nombre), Buffer.from(m.result.data, "base64"));
    };
    await enviar("Page.enable");
    await enviar("Page.navigate", { url: "http://127.0.0.1:" + servidor.address().port + "/" });
    await esperarCondicion("typeof abrirColeccion === 'function'");
    await enviar("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await evaluar("abrirColeccion()");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-coleccion').length"), 24);
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-coleccion img').length"), 0);
    assert.equal(await evaluar("[...document.querySelectorAll('.tarjeta-coleccion')].every(t=>t.textContent.includes('???') && !t.querySelector('[title], [alt], [src]'))"), true);
    assert.match(await evaluar("document.getElementById('cuentaColeccion').textContent"), /0 \/ 40/);
    await captura("vista-coleccion-escritorio.png");
    await evaluar("cambiarPaginaColeccion(1)");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-coleccion').length"), 16);
    await evaluar("cerrarColeccion(); empezarJuego('normal')");
    await esperarCondicion("!!imagenActual");
    await evaluar("document.getElementById('respuesta').value=buscarAcertijo(partida.acertijoId).respuestas[0]; comprobar()");
    const guardado = await evaluar("localStorage.getItem('pixelDailyCollectionV1')");
    assert.equal(Object.keys(JSON.parse(guardado).descubrimientos).length, 1);
    await enviar("Page.reload");
    await esperarCondicion("typeof abrirColeccion === 'function'");
    await evaluar("abrirColeccion(); document.getElementById('filtroColeccion').value='descubiertas'; cambiarFiltrosColeccion()");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-coleccion').length"), 1);
    await captura("vista-coleccion-descubierta.png");
    await evaluar("document.querySelector('.tarjeta-coleccion').click()");
    assert.equal(await evaluar("document.getElementById('fichaColeccion').open"), true);
    await evaluar("cerrarFichaColeccion(); document.getElementById('filtroColeccion').value='todas'; cambiarFiltrosColeccion()");
    await enviar("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    await evaluar("window.scrollTo(0,0)");
    assert.equal(await evaluar("document.documentElement.scrollWidth <= window.innerWidth"), true);
    await captura("vista-coleccion-movil.png");
    assert.equal(await evaluar("localStorage.getItem('pixelDailyCollectionV1')"), guardado);
    console.log("Edge: galería, bloqueo, paginación, acierto, recarga, ficha y móvil correctos.");
  } finally {
    if (ws) ws.close();
    proceso.kill();
    servidor.close();
    // El perfil temporal se conserva si Edge aún mantiene archivos abiertos.
    try {
      const destino = fs.realpathSync(perfil);
      if (path.dirname(destino) === fs.realpathSync(__dirname) && path.basename(destino).startsWith("pixel-edge-")) {
        fs.rmSync(destino, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
      }
    } catch {}
  }
})().catch(error => { console.error(error); process.exitCode = 1; servidor.close(); });

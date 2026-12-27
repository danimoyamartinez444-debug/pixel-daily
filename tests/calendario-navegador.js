// Ejecutar con node tests/calendario-navegador.js. Requiere Edge y Node 22+.
const http = require("node:http"), fs = require("node:fs"), path = require("node:path");
const cp = require("node:child_process"), assert = require("node:assert/strict");
const raiz = path.resolve(__dirname, "..");
const edge = [process.env.EDGE_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(p => p && fs.existsSync(p));
if (!edge) throw Error("No se encontró Edge. Define EDGE_PATH.");
const servidor = http.createServer((req, res) => {
  const nombre = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const archivo = path.resolve(raiz, "." + (nombre === "/" ? "/index.html" : nombre));
  if (!archivo.startsWith(raiz + path.sep)) return res.writeHead(403).end();
  try {
    res.setHeader("Content-Type", { ".html": "text/html", ".js": "text/javascript",
      ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg" }[path.extname(archivo)] || "application/octet-stream");
    res.end(fs.readFileSync(archivo));
  } catch { res.writeHead(404).end(); }
});
const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  await new Promise(resolve => servidor.listen(0, "127.0.0.1", resolve));
  const perfil = fs.mkdtempSync(path.join(__dirname, "pixel-calendario-"));
  const proceso = cp.spawn(edge, ["--headless", "--disable-gpu", "--remote-debugging-port=0",
    "--user-data-dir=" + perfil, "about:blank"], { stdio: "ignore", windowsHide: true });
  let ws;
  try {
    let puerto;
    for (let i = 0; i < 100; i++) {
      try { puerto = Number(fs.readFileSync(path.join(perfil, "DevToolsActivePort"), "utf8").split("\n")[0]); break; } catch {}
      await esperar(150);
    }
    if (!puerto) throw Error("Edge no inició las pruebas.");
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
    const listo = async () => {
      for (let i = 0; i < 100; i++) {
        try { if (await evaluar("typeof abrirCalendario === 'function'")) return; } catch {}
        await esperar(100);
      }
      throw Error("La página no terminó de cargar.");
    };
    await enviar("Page.enable");
    await enviar("Page.navigate", { url: "http://127.0.0.1:" + servidor.address().port + "/" });
    await listo();
    await enviar("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    // Datos sintéticos solo en el perfil temporal de pruebas.
    const fechas = await evaluar(`(() => {
      const mes = fechaUTC().slice(0,7) + "-01";
      const anterior = desplazarMesCalendario(mes, -1);
      const fechas = [anterior, anterior.slice(0,8) + "02", anterior.slice(0,8) + "03"];
      const estado = leerEstado();
      const id = acertijoDelDia(fechaUTC()).id;
      estado.diarios[fechas[0]] = { fecha: fechas[0], acertijoId: id, modo: "normal", terminado: true, gano: true, intentos: 2, pistasUsadas: 1 };
      estado.diarios[fechas[1]] = { fecha: fechas[1], acertijoId: id, modo: "dificil", terminado: true, gano: false, intentos: 3, pistasUsadas: 0 };
      estado.estadisticas.normal = { partidas: 1, victorias: 1, intentosTotales: 2 };
      estado.estadisticas.dificil = { partidas: 1, victorias: 0, intentosTotales: 0 };
      localStorage.setItem("pixelDailyOfficialV2", JSON.stringify(estado));
      return fechas;
    })()`);
    const original = await evaluar("localStorage.getItem('pixelDailyOfficialV2')");
    await evaluar("abrirCalendario()");
    assert.equal(await evaluar("document.getElementById('mesSiguiente').disabled"), true);
    assert.equal(await evaluar("document.querySelectorAll('.dia-calendario.futuro:not(:disabled)').length"), 0);
    await evaluar("cambiarMesCalendario(-1)");
    assert.equal(await evaluar("document.querySelectorAll('.dia-calendario.ganado').length"), 1);
    assert.equal(await evaluar("document.querySelectorAll('.dia-calendario.perdido').length"), 1);
    await evaluar("document.getElementById(" + JSON.stringify("dia-" + fechas[1]) + ").click()");
    assert.match(await evaluar("document.getElementById('fichaCalendario').textContent"), /Derrota/);
    assert.equal(await evaluar("!!document.querySelector('.imagen-ficha-calendario')"), true);
    await evaluar("document.getElementById(" + JSON.stringify("dia-" + fechas[2]) + ").click()");
    assert.match(await evaluar("document.getElementById('fichaCalendario').textContent"), /No hay una partida oficial/);
    await enviar("Page.reload");
    await esperar(500);
    await listo();
    await evaluar("abrirCalendario(); cambiarMesCalendario(-1)");
    assert.equal(await evaluar("document.querySelectorAll('.dia-calendario.ganado').length"), 1);
    assert.equal(await evaluar("localStorage.getItem('pixelDailyOfficialV2')"), original);
    await enviar("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    assert.equal(await evaluar("document.documentElement.scrollWidth <= window.innerWidth"), true);
    await evaluar("cerrarCalendario()");
    assert.equal(await evaluar("document.getElementById('inicio').classList.contains('active')"), true);
    console.log("Edge: navegación, fichas, recarga, solo lectura y vista móvil correctos.");
  } finally {
    if (ws) ws.close();
    proceso.kill();
    servidor.close();
    // El perfil se conserva en la carpeta temporal si Edge aún lo está usando.
    try {
      const destino = fs.realpathSync(perfil);
      if (path.dirname(destino) === fs.realpathSync(__dirname) && path.basename(destino).startsWith("pixel-calendario-")) {
        fs.rmSync(destino, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
      }
    } catch {}
  }
})().catch(error => { console.error(error); process.exitCode = 1; servidor.close(); });

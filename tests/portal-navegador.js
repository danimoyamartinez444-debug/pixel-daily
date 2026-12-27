// Navegación y publicación bajo un subdirectorio, como en GitHub Pages.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const raiz = path.resolve(__dirname, "..");
const edge = [process.env.EDGE_PATH, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(p => p && fs.existsSync(p));
if (!edge) throw Error("Define EDGE_PATH con la ruta de Edge.");
const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (!url.pathname.startsWith("/pixel-daily/")) return res.writeHead(404).end();
  const nombre = decodeURIComponent(url.pathname.slice("/pixel-daily/".length)) || "index.html";
  const archivo = path.resolve(raiz, nombre);
  if (!archivo.startsWith(raiz + path.sep)) return res.writeHead(404).end();
  try {
    const tipo = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
      ".svg": "image/svg+xml", ".jpg": "image/jpeg" }[path.extname(archivo)];
    res.setHeader("Content-Type", tipo || "application/octet-stream");
    res.end(fs.readFileSync(archivo));
  } catch { res.writeHead(404).end(); }
});
const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  await new Promise(resolve => servidor.listen(0, "127.0.0.1", resolve));
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "pixel-portal-"));
  const proceso = spawn(edge, ["--headless", "--disable-gpu", "--remote-debugging-port=0",
    "--user-data-dir=" + perfil, "about:blank"], { stdio: "ignore", windowsHide: true });
  let ws;
  try {
    let puerto;
    for (let i = 0; i < 100 && !puerto; i++) {
      try { puerto = Number(fs.readFileSync(path.join(perfil, "DevToolsActivePort"), "utf8").split("\n")[0]); } catch {}
      if (!puerto) await esperar(150);
    }
    if (!puerto) throw Error("Edge no inició.");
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
      const n = ++id;
      pendientes.set(n, resolve);
      ws.send(JSON.stringify({ id: n, method, params }));
    });
    const evaluar = async expression => {
      const m = await enviar("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (m.result?.exceptionDetails) throw Error(JSON.stringify(m.result.exceptionDetails));
      return m.result?.result?.value;
    };
    const hasta = async expression => {
      for (let i = 0; i < 100; i++) {
        try { if (await evaluar(expression)) return; } catch {}
        await esperar(100);
      }
      throw Error("Tiempo agotado · " + expression);
    };
    await enviar("Page.navigate", { url: "http://127.0.0.1:" + servidor.address().port + "/pixel-daily/" });
    await hasta("typeof window.pixelNavegacion === 'object'");
    await enviar("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const activa = vista => "document.getElementById(" + JSON.stringify(vista) + ").classList.contains('active')";
    await hasta(activa("inicio"));
    if (process.env.PIXEL_CAPTURA) {
      const captura = await enviar("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(process.env.PIXEL_CAPTURA, Buffer.from(captura.result.data, "base64"));
    }
    await evaluar("document.querySelector('.play-button').click()");
    await hasta(activa("seleccion"));
    assert.equal(await evaluar("location.hash"), "#jugar");
    await evaluar("document.getElementById('jugarNormal').click()");
    await hasta("!!imagenActual && " + activa("juego"));
    await evaluar("usarPista()");
    await evaluar("volverInicio(); irASeccion('estadisticas')");
    await hasta(activa("estadisticas"));
    await evaluar("irASeccion('seleccion'); empezarJuego('normal')");
    await hasta("!!imagenActual && partida.pistasUsadas === 1");
    await evaluar("volverInicio(); irASeccion('reglas')");
    await hasta(activa("reglas"));
    await evaluar("irASeccion('coleccion')");
    await hasta(activa("coleccion"));
    await evaluar("irASeccion('calendario')");
    await hasta(activa("calendario"));
    await evaluar("history.back()");
    await hasta(activa("coleccion"));
    await enviar("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    await evaluar("irASeccion('inicio')");
    assert.equal(await evaluar("document.documentElement.scrollWidth <= innerWidth"), true);
    console.log("Portal: rutas, historial, partida recuperada, móvil y subdirectorio correctos.");
  } finally {
    ws?.close();
    proceso.kill();
    servidor.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; servidor.close(); });

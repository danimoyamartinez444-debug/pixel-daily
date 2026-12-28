const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const raiz = path.resolve(__dirname, "..");
const sitio = process.env.PIXEL_ADIVINA_PUBLICACION === "1" ? path.join(raiz, "publicacion") : raiz;
const edge = [process.env.EDGE_PATH, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(p => p && fs.existsSync(p));
if (!edge) throw Error("Define EDGE_PATH con la ruta de Edge.");
const servidor = http.createServer((req, res) => {
  const ruta = new URL(req.url, "http://localhost").pathname;
  if (!ruta.startsWith("/pixel-daily/")) return res.writeHead(404).end();
  const nombre = decodeURIComponent(ruta.slice("/pixel-daily/".length)) || "index.html";
  const archivo = path.resolve(sitio, nombre);
  if (!archivo.startsWith(sitio + path.sep)) return res.writeHead(404).end();
  try {
    res.setHeader("Content-Type", { ".html": "text/html", ".js": "text/javascript",
      ".css": "text/css", ".svg": "image/svg+xml" }[path.extname(archivo)] || "application/octet-stream");
    res.end(fs.readFileSync(archivo));
  } catch { res.writeHead(404).end(); }
});
const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  await new Promise(resolve => servidor.listen(0, "127.0.0.1", resolve));
  const perfil = fs.mkdtempSync(path.join(raiz, ".pixel-adivina-"));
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
    await enviar("Emulation.setDeviceMetricsOverride", { width: 1100, height: 900, deviceScaleFactor: 1, mobile: false });
    await enviar("Page.navigate", { url: "http://127.0.0.1:" + servidor.address().port + "/pixel-daily/#pokedex-kanto" });
    await hasta("document.getElementById('kanto')?.classList.contains('active')");
    const abrir = "document.getElementById('abrirAdivinaPokemon').click()";
    const estado = "JSON.parse(localStorage.getItem('pixelDailyAdivinaPokemonV1'))";
    const responder = s => "document.getElementById('respuestaAdivina').value=" + JSON.stringify(s) +
      "; document.getElementById('formAdivina').requestSubmit()";
    const originales = "JSON.stringify(['pixelDailyOfficialV2','pixelDailyLegacyBackupV2','pixelDailyStatsByMode','pixelDailyStreak','pixelDailyCollectionV1','pixelDailyCollectionRecoveryV1','pixelDailyKantoV1'].map(k=>[k,localStorage.getItem(k)]))";
    const antes = await evaluar(originales);
    await evaluar(abrir);
    await hasta("document.getElementById('adivinaPokemon').open");
    await hasta("document.getElementById('imagenAdivina').getContext('2d').getImageData(0,0,256,256).data.some(v=>v!==0)");
    if (process.env.PIXEL_CAPTURA) {
      const captura = await enviar("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(process.env.PIXEL_CAPTURA, Buffer.from(captura.result.data, "base64"));
    }
    assert.match(await evaluar("document.getElementById('pistaAdivina').textContent"), /Tipo:/);
    const nombre = await evaluar("window.POKEDEX.find(p=>p.numero===" + await evaluar(estado + ".orden[0]") + ").nombre");
    const pixeles = "document.getElementById('imagenAdivina').toDataURL()";
    const inicial = await evaluar(pixeles);
    await evaluar(responder("incorrecto"));
    assert.equal(await evaluar(estado + ".fallos"), 1);
    assert.notEqual(await evaluar(pixeles), inicial);
    await enviar("Page.reload");
    await hasta("typeof window.pixelNavegacion === 'object'");
    await evaluar(abrir);
    assert.equal(await evaluar(estado + ".fallos"), 1);
    await evaluar(responder(nombre.toUpperCase()));
    assert.equal(await evaluar(estado + ".resultado"), "acierto");
    assert.equal(await evaluar("document.getElementById('pantallaAdivina').classList.contains('victoria')"), true);
    await evaluar("document.getElementById('siguienteAdivina').click()");
    await hasta("document.getElementById('imagenAdivina').getContext('2d').getImageData(0,0,256,256).data.some(v=>v!==0)");
    let anterior = await evaluar(pixeles);
    for (let i = 0; i < 5; i++) {
      await evaluar(responder("incorrecto"));
      if (i < 4) {
        const nuevo = await evaluar(pixeles);
        assert.notEqual(nuevo, anterior);
        anterior = nuevo;
      }
    }
    assert.equal(await evaluar(estado + ".resultado"), "fallo");
    assert.deepEqual(await evaluar("[document.getElementById('aciertosAdivina').textContent,document.getElementById('jugadasAdivina').textContent,document.getElementById('porcentajeAdivina').textContent,document.getElementById('rachaAdivina').textContent]"), ["1","2","50 %","1"]);
    await evaluar("document.getElementById('siguienteAdivina').click()");
    const tercero = await evaluar("window.POKEDEX.find(p=>p.numero===" + await evaluar(estado + ".orden[2]") + ").nombre");
    await evaluar(responder(tercero));
    assert.equal(await evaluar(estado + ".aciertos"), 2);
    assert.equal(await evaluar(originales), antes);
    await enviar("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    assert.equal(await evaluar("document.getElementById('adivinaPokemon').scrollWidth <= document.getElementById('adivinaPokemon').clientWidth"), true);
    await evaluar("document.getElementById('volverAdivina').click()");
    assert.equal(await evaluar("document.getElementById('adivinaPokemon').open"), false);
    console.log("Navegador: pistas, acierto, cinco fallos, estadísticas, recarga y móvil correctos.");
  } finally {
    ws?.close();
    proceso.kill();
    servidor.close();
    if (path.dirname(perfil) === raiz && path.basename(perfil).startsWith(".pixel-adivina-")) {
      try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); }
      catch { console.warn("No se pudo retirar el perfil temporal:", perfil); }
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; servidor.close(); });

// Prueba de la sección Kanto bajo un subdirectorio de publicación.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const raiz = path.resolve(__dirname, "..");
const sitio = process.env.PIXEL_KANTO_PUBLICACION === "1" ? path.join(raiz, "publicacion") : raiz;
const { pathToFileURL } = require("node:url");
const edge = [process.env.EDGE_PATH, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(p => p && fs.existsSync(p));
if (!edge) throw Error("Define EDGE_PATH con la ruta de Edge.");
const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (!url.pathname.startsWith("/pixel-daily/")) return res.writeHead(404).end();
  const nombre = decodeURIComponent(url.pathname.slice("/pixel-daily/".length)) || "index.html";
  const archivo = path.resolve(sitio, nombre);
  if (!archivo.startsWith(sitio + path.sep)) return res.writeHead(404).end();
  try {
    res.setHeader("Content-Type", {".html":"text/html",".js":"text/javascript",".css":"text/css",
      ".svg":"image/svg+xml"}[path.extname(archivo)] || "application/octet-stream");
    res.end(fs.readFileSync(archivo));
  } catch { res.writeHead(404).end(); }
});
const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  await new Promise(resolve => servidor.listen(0, "127.0.0.1", resolve));
  const perfil = fs.mkdtempSync(path.join(raiz, ".pixel-kanto-test-"));
  const proceso = spawn(edge, ["--headless", "--disable-gpu", "--remote-debugging-port=0",
    "--user-data-dir=" + perfil, "about:blank"], {stdio:"ignore", windowsHide:true});
  let ws;
  try {
    let puerto;
    for (let i=0;i<100 && !puerto;i++) {
      try { puerto = Number(fs.readFileSync(path.join(perfil,"DevToolsActivePort"),"utf8").split("\n")[0]); } catch {}
      if (!puerto) await esperar(150);
    }
    if (!puerto) throw Error("Edge no inició.");
    const paginas = await (await fetch("http://127.0.0.1:" + puerto + "/json/list")).json();
    ws = new WebSocket(paginas.find(p => p.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve,reject) => {ws.onopen=resolve;ws.onerror=reject;});
    let id=0;
    const pendientes=new Map();
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(pendientes.has(m.id)){pendientes.get(m.id)(m);pendientes.delete(m.id);}};
    const enviar=(method,params={})=>new Promise(resolve=>{const n=++id;pendientes.set(n,resolve);ws.send(JSON.stringify({id:n,method,params}));});
    const evaluar=async expression=>{
      const m=await enviar("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
      if(m.result?.exceptionDetails)throw Error(JSON.stringify(m.result.exceptionDetails));
      return m.result?.result?.value;
    };
    const hasta=async expression=>{
      for(let i=0;i<100;i++){try{if(await evaluar(expression))return;}catch{}await esperar(100);}
      throw Error("Tiempo agotado · "+expression);
    };
    const base="http://127.0.0.1:"+servidor.address().port+"/pixel-daily/";
    await enviar("Page.navigate",{url:base});
    await hasta("typeof window.pixelNavegacion === 'object'");
    await enviar("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    assert.equal(await evaluar("!!document.querySelector('.enlace-kanto-portada') && !!document.querySelector('.nav-kanto a')"),true);
    if (process.env.PIXEL_CAPTURA_PORTADA_KANTO) {
      const captura=await enviar("Page.captureScreenshot",{format:"png"});
      fs.writeFileSync(process.env.PIXEL_CAPTURA_PORTADA_KANTO,Buffer.from(captura.result.data,"base64"));
    }
    await evaluar("document.querySelector('.enlace-kanto-portada').click()");
    await hasta("document.getElementById('kanto').classList.contains('active')");
    if (process.env.PIXEL_CAPTURA_SECCION_KANTO) {
      const captura=await enviar("Page.captureScreenshot",{format:"png"});
      fs.writeFileSync(process.env.PIXEL_CAPTURA_SECCION_KANTO,Buffer.from(captura.result.data,"base64"));
    }
    await evaluar("document.querySelector('.nav-kanto a').click(); irASeccion('inicio')");
    await hasta("document.getElementById('inicio').classList.contains('active')");
    await evaluar("document.querySelector('.nav-kanto a').click()");
    await hasta("document.getElementById('kanto').classList.contains('active')");
    await evaluar("irASeccion('inicio')");
    await hasta("document.getElementById('inicio').classList.contains('active')");
    await evaluar("document.getElementById('abrirKanto').click()");
    await hasta("document.getElementById('kanto').classList.contains('active')");
    assert.equal(await evaluar("location.hash"),"#pokedex-kanto");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-kanto').length"),151);
    assert.equal(await evaluar("Promise.all([...document.querySelectorAll('.tarjeta-kanto img')].map(i=>{i.loading='eager';return i.decode().then(()=>true,()=>false)})).then(a=>a.every(Boolean))"),true);
    await evaluar("document.getElementById('tipoKanto').value='Fuego'; document.getElementById('tipoKanto').dispatchEvent(new Event('change'))");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-kanto').length > 0 && document.querySelectorAll('.tarjeta-kanto').length < 151"),true);
    await evaluar("document.getElementById('tipoKanto').value=''; document.getElementById('buscarKanto').value='001'; document.getElementById('buscarKanto').dispatchEvent(new Event('input'))");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-kanto').length"),1);
    await evaluar("document.querySelector('.tarjeta-kanto').click(); document.getElementById('marcarKanto').click(); document.getElementById('cerrarFichaKanto').click()");
    assert.equal(await evaluar("document.getElementById('cuentaKanto').textContent"),"1 / 151");
    await enviar("Page.navigate",{url:base+"#pokedex-kanto"});
    await hasta("document.getElementById('cuentaKanto').textContent === '1 / 151'");
    await enviar("Emulation.setDeviceMetricsOverride",{width:375,height:812,deviceScaleFactor:1,mobile:true});
    assert.equal(await evaluar("document.documentElement.scrollWidth <= innerWidth"),true);
    await evaluar("irASeccion('coleccion')");
    await hasta("document.getElementById('coleccion').classList.contains('active')");
    await evaluar("history.back()");
    await hasta("document.getElementById('kanto').classList.contains('active')");
    await evaluar("document.getElementById('buscarKanto').value='Bulbasaur'; document.getElementById('buscarKanto').dispatchEvent(new Event('input'))");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-kanto').length"),1);
    await evaluar("document.getElementById('buscarKanto').value=''; document.getElementById('estadoKanto').value='si'; document.getElementById('estadoKanto').dispatchEvent(new Event('change'))");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-kanto').length"),1);
    await enviar("Page.navigate",{url:pathToFileURL(path.join(sitio,"index.html")).href});
    await hasta("typeof window.pixelNavegacion === 'object' && document.getElementById('inicio').classList.contains('active')");
    await evaluar("document.querySelector('.enlace-kanto-portada').click()");
    await hasta("document.getElementById('kanto').classList.contains('active')");
    assert.equal(await evaluar("document.querySelectorAll('.tarjeta-kanto').length"),151);
    if (process.env.PIXEL_CAPTURA_KANTO) {
      await enviar("Emulation.setDeviceMetricsOverride",{width:1200,height:950,deviceScaleFactor:1,mobile:false});
      await enviar("Page.navigate",{url:base+"pokedex/previews/lotes.html"});
      await hasta("document.querySelectorAll('#dibujos .ficha').length === 20");
      for (let lote=1;lote<8;lote++) {
        await evaluar("document.getElementById('lote').value='"+lote+"'; document.getElementById('lote').dispatchEvent(new Event('change')); Promise.all([...document.querySelectorAll('#dibujos img')].map(i=>i.decode())).then(()=>true)");
        const captura=await enviar("Page.captureScreenshot",{format:"png"});
        const destino=path.parse(process.env.PIXEL_CAPTURA_KANTO);
        fs.writeFileSync(path.join(destino.dir,"kanto-lote-"+String(lote+1).padStart(3,"0")+".png"),Buffer.from(captura.result.data,"base64"));
      }
    }
    console.log("Kanto: 151 imágenes, filtros, fichas, progreso, navegación y móvil correctos.");
  } finally {
    ws?.close();
    const salida = new Promise(resolve => {
      if (proceso.exitCode !== null || proceso.signalCode !== null) resolve();
      else proceso.once("exit", resolve);
    });
    proceso.kill();
    await salida;
    servidor.close();
    const destino = path.resolve(perfil);
    if (path.dirname(destino) === raiz && path.basename(destino).startsWith(".pixel-kanto-test-")) {
      try { fs.rmSync(destino, {recursive:true, force:true, maxRetries:5, retryDelay:200}); } catch {}
    }
  }
})().catch(error=>{console.error(error);process.exitCode=1;servidor.close();});

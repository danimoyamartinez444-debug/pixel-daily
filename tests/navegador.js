const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),cp=require("node:child_process"),assert=require("node:assert/strict");
const raiz=process.cwd();
const servidor=http.createServer((req,res)=>{
 const f=path.join(raiz,decodeURIComponent(req.url.split("?")[0])==="/"? "index.html":decodeURIComponent(req.url.split("?")[0]));
 try {const b=fs.readFileSync(f);res.setHeader("Content-Type",({".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".jpg":"image/jpeg"})[path.extname(f)]||"application/octet-stream");res.end(b)}catch{res.writeHead(404).end()}
});
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>servidor.listen(0,"127.0.0.1",r));
 const edge=cp.spawn("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",["--headless","--disable-gpu","--remote-debugging-port=9337","--user-data-dir="+fs.mkdtempSync(path.join(os.tmpdir(),"pixel-test-")),"about:blank"],{stdio:"ignore"});
 try{
 let paginas;
 for(let i=0;i<60;i++){try{paginas=await(await fetch("http://127.0.0.1:9337/json/list")).json();if(paginas.length)break}catch{}await dormir(200)}
 const ws=new WebSocket(paginas[0].webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pendientes=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pendientes.has(m.id)){pendientes.get(m.id)(m);pendientes.delete(m.id)}};
 const enviar=(method,params={})=>new Promise(r=>{let n=++id;pendientes.set(n,r);ws.send(JSON.stringify({id:n,method,params}))});
 const evaluar=async expression=>{const m=await enviar("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(m.result?.exceptionDetails)throw Error(JSON.stringify(m.result.exceptionDetails));return m.result?.result?.value};
 await enviar("Page.enable");
 await enviar("Page.navigate",{url:"http://127.0.0.1:"+servidor.address().port+"/"});
 for(let i=0;i<50;i++){if(await evaluar("typeof empezarJuego==='function'"))break;await dormir(100)}
 await evaluar("empezarJuego('normal')");
 for(let i=0;i<50;i++){if(await evaluar("!!imagenActual"))break;await dormir(100)}
 assert.equal(await evaluar("!!imagenActual"),true);
 const captura=await enviar("Page.captureScreenshot",{format:"png"});fs.writeFileSync("tests/vista-juego.png",Buffer.from(captura.result.data,"base64"));
 const respuesta=await evaluar("buscarAcertijo(partida.acertijoId).respuestas[0]");
 await evaluar("document.getElementById('respuesta').value="+JSON.stringify(respuesta)+"; comprobar()");
 assert.equal(await evaluar("partida.gano"),true);
 assert.equal(await evaluar("!document.getElementById('siguienteReto').hidden"),true);
 const oficial=await evaluar("localStorage.getItem('pixelDailyOfficialV2')");
 const anterior=await evaluar("partida.acertijoId");
 await evaluar("siguienteReto()");
 for(let i=0;i<50;i++){if(await evaluar("!!imagenActual"))break;await dormir(100)}
 assert.notEqual(await evaluar("partida.acertijoId"),anterior);
 assert.equal(await evaluar("tipo==='practica' && partida.restantes===5 && partida.pistasUsadas===0"),true);
 await evaluar("usarPista(); document.getElementById('respuesta').value='respuesta incorrecta'; comprobar()");
 const guardada=await evaluar("partida.acertijoId");
 await enviar("Page.reload");
 for(let i=0;i<60;i++){try{if(await evaluar("typeof imagenActual!=='undefined' && !!imagenActual && tipo==='practica'"))break}catch{}await dormir(100)}
 assert.equal(await evaluar("partida.acertijoId"),guardada);
 assert.equal(await evaluar("partida.restantes===4 && partida.pistasUsadas===1"),true);
 await evaluar("document.getElementById('respuesta').value=buscarAcertijo(partida.acertijoId).respuestas[0]; comprobar(); document.getElementById('siguienteReto').scrollIntoView()");
 assert.equal(await evaluar("!document.getElementById('siguienteReto').hidden"),true);
 await dormir(900);
 const fin=await enviar("Page.captureScreenshot",{format:"png"});fs.writeFileSync("tests/vista-continuacion.png",Buffer.from(fin.result.data,"base64"));
 assert.equal(await evaluar("localStorage.getItem('pixelDailyOfficialV2')"),oficial);
 await evaluar("volverInicio(); elegirTipo('practica'); empezarJuego('dificil')");
 for(let i=0;i<50;i++){if(await evaluar("!!imagenActual"))break;await dormir(100)}
 await evaluar("for(let i=0;i<3;i++){document.getElementById('respuesta').value='respuesta incorrecta';comprobar()}");
 assert.equal(await evaluar("partida.gano"),false);
 assert.equal(await evaluar("!document.getElementById('siguienteReto').hidden"),true);
 await enviar("Emulation.setDeviceMetricsOverride",{width:375,height:812,deviceScaleFactor:1,mobile:true});
 await evaluar("document.getElementById('siguienteReto').scrollIntoView()");
 await dormir(900);
 const movil=await enviar("Page.captureScreenshot",{format:"png"});fs.writeFileSync("tests/vista-movil.png",Buffer.from(movil.result.data,"base64"));
 assert.equal(await evaluar("document.documentElement.scrollWidth <= window.innerWidth"),true);
 await evaluar("siguienteReto()");
 for(let i=0;i<50;i++){if(await evaluar("!!imagenActual"))break;await dormir(100)}
 assert.equal(await evaluar("partida.modo==='dificil' && partida.restantes===3 && partida.pistasUsadas===0"),true);
 assert.equal(await evaluar("localStorage.getItem('pixelDailyOfficialV2')"),oficial);
 console.log("Navegador: imagen cargada, victoria diaria, derrota práctica y vista móvil correctas.");ws.close();
 }finally{edge.kill();servidor.close()}
})().catch(e=>{console.error(e);process.exitCode=1;servidor.close()});


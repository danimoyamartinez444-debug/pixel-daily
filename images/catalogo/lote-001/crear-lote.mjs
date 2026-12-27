import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(dir,'../../..');
const K='#100F0F', B='#514233', M='#805B3C', O='#D8842C', D='#A96025', C='#F3E2D3', T='#D7B699', P='#D9877B', W='#FFFFFF';
const G='#65854C', H='#91A65C', J='#405F39', U='#628D9E', V='#41677B', L='#A2C0C7', R='#B84D3F';
function inside(x,y,p) {
  let b=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++) {
    const [a,c]=p[i],[d,e]=p[j];
    if((c>y)!==(e>y) && x<(d-a)*(y-c)/(e-c)+a) b=!b;
  }
  return b;
}
function canvas() {
  const a=Array.from({length:64},()=>Array(64).fill(null));
  const mask=(fn)=>{const v=[];for(let y=1;y<63;y++)for(let x=1;x<63;x++)if(fn(x+.5,y+.5))v.push([x,y]);return v;};
  function paint(v,c,outline=false,clip=false) {
    if(outline) for(const [x,y] of v) for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]) if(x+dx>0&&x+dx<63&&y+dy>0&&y+dy<63)a[y+dy][x+dx]=K;
    for(const [x,y] of v) if(!clip||a[y][x]&&a[y][x]!==K)a[y][x]=c;
  }
  const poly=(c,p,o=false,clip=false)=>paint(mask((x,y)=>inside(x,y,p)),c,o,clip);
  const ell=(c,x,y,rx,ry,o=false,clip=false)=>paint(mask((u,v)=>((u-x)/rx)**2+((v-y)/ry)**2<=1),c,o,clip);
  const rect=(c,x,y,w,h,clip=false)=>paint(mask((u,v)=>u>=x&&u<x+w&&v>=y&&v<y+h),c,false,clip);
  function eye(x,y) {rect(K,x,y,3,4);rect(W,x,y,1,1);}
  return {a,poly,ell,rect,eye};
}
const art=[];
const alternativas={
  pez:['pez naranja'],tortuga:['tortuga terrestre'],buho:['búho','buho'],zorro:['zorro rojo'],
  elefante:['elefante gris'],pinguino:['pingüino','pinguino'],mariposa:['mariposa naranja'],
  caracol:['caracol de tierra'],rana:['rana verde'],ballena:['ballena azul'],
  leon:['león','leon'],panda:['oso panda'],cocodrilo:['cocodrilo verde'],pulpo:['pulpo rosado'],
  abeja:['abeja melífera'],delfin:['delfín','delfin'],ciervo:['venado'],
  koala:['oso koala'],pato:['pato verde'],erizo:['erizo terrestre']
};
function add(id,respuestas,pistas,dificultad,draw) {
  const c=canvas(); draw(c);
  respuestas=[...new Set([...respuestas,...alternativas[id]])];
  art.push({id,respuestas,pistas,dificultad,pix:c.a});
}
add('pez',['pez','pez de colores'],['Respira mediante branquias.','Tiene aletas y vive bajo el agua.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(O,[[38,29],[51,19],[53,20],[51,31],[54,41],[50,42],[39,35]],true);
  p(D,[[43,32],[50,27],[49,34],[52,40],[44,36]]);
  p(D,[[22,25],[27,16],[36,19],[41,27]],true);
  e(O,29,32,17,11,true);
  p(D,[[14,35],[22,40],[32,41],[42,35],[40,40],[32,44],[22,43]],false,true);
  p('#F2AD59',[[16,28],[22,23],[30,23],[25,27],[19,30]],false,true);
  p(D,[[29,31],[36,29],[34,36],[28,38]],true);
  eye(17,29);r(B,13,35,3,1);
});
add('tortuga',['tortuga'],['Lleva un caparazón protector.','Es un reptil que se mueve despacio en tierra.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(G,[[18,36],[14,42],[10,43],[15,46],[23,43]],true);
  e(G,24,44,5,4,true);e(G,43,44,5,4,true);
  e(G,48,33,8,7,true);eye(50,29);
  p(J,[[16,36],[18,29],[24,22],[34,20],[43,24],[48,33],[47,40],[39,44],[21,43]],true);
  p(G,[[20,33],[25,25],[34,23],[42,27],[45,34],[38,39],[25,39]]);
  p(H,[[25,28],[32,25],[37,28],[35,34],[28,35],[23,32]]);
  p(J,[[28,35],[35,34],[38,38],[35,41],[26,40]]);
  p(J,[[21,30],[25,32],[28,35],[27,38],[24,40],[25,37],[26,35],[23,33]]);
  p(J,[[34,24],[34,27],[38,30],[42,29],[43,31],[38,32],[33,29],[32,26]]);
  r(B,48,36,5,1);
});
add('buho',['búho','buho'],['Es un ave de hábitos nocturnos.','Sus grandes ojos miran hacia delante.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(B,[[18,24],[17,14],[25,18],[32,17],[40,18],[47,14],[46,27]],true);
  e(M,32,35,15,17,true);e(T,32,38,10,12);
  p(B,[[19,29],[23,33],[22,43],[17,46],[15,37]],true);
  p(B,[[43,30],[48,35],[48,44],[43,46],[40,38]],true);
  e(C,25,26,8,8,true);e(C,39,26,8,8,true);
  eye(23,24);eye(37,24);
  p(O,[[30,29],[34,29],[32,34]],true);
  for(const x of [27,33,38])r(M,x,39,2,2);
  r(O,23,50,5,2);r(O,36,50,5,2);
});
add('zorro',['zorro'],['Su cola es larga y muy tupida.','Tiene orejas triangulares y hocico fino.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(O,[[36,40],[43,35],[48,27],[53,24],[55,31],[54,40],[49,47],[40,49]],true);
  p(C,[[48,29],[53,24],[55,30],[54,35],[50,34]]);
  e(O,31,40,13,10,true);
  p(B,[[22,43],[27,43],[27,51],[22,51]],true);
  p(B,[[35,43],[40,43],[40,51],[35,51]],true);
  p(O,[[15,26],[16,13],[22,17],[26,23],[34,22],[39,13],[43,15],[41,28],[44,32],[36,37],[24,37],[16,32]],true);
  p(B,[[16,15],[21,19],[23,24],[17,24]]);p(B,[[38,18],[41,15],[40,25],[35,24]]);
  p(C,[[16,30],[23,29],[29,32],[35,29],[42,30],[36,36],[26,39],[20,35]]);
  eye(21,26);eye(35,26);r(K,28,32,4,2);
});
add('elefante',['elefante'],['Usa su trompa para recoger agua y comida.','Tiene orejas grandes y puede tener colmillos.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  e(U,35,33,17,13,true);
  p(U,[[26,37],[30,38],[30,50],[24,50],[23,44]],true);
  p(U,[[41,37],[47,37],[48,50],[41,50]],true);
  p(U,[[15,25],[25,22],[31,26],[28,37],[20,39],[19,47],[14,49],[10,46],[10,42],[14,43]],true);
  p(V,[[17,36],[21,36],[18,46],[14,47],[12,45],[16,44]]);
  e(L,28,31,8,10,true);e(U,28,31,5,7);
  eye(16,28);p(C,[[20,36],[23,36],[20,41],[18,41]]);
  r(V,32,43,7,3);r(L,25,48,4,2);r(L,42,48,5,2);
});
add('pinguino',['pingüino','pinguino'],['Es un ave que no vuela.','Nada muy bien y muchas especies viven en regiones frías.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(O,[[22,48],[30,48],[30,53],[19,54],[18,52]],true);
  p(O,[[35,48],[42,48],[46,53],[34,54]],true);
  e(B,32,33,14,20,true);
  p(B,[[20,29],[16,34],[13,44],[16,46],[22,39]],true);
  p(B,[[43,28],[48,34],[51,43],[48,46],[42,38]],true);
  e(C,32,36,9,15);
  e(C,28,23,5,5);e(C,36,23,5,5);
  eye(26,21);eye(36,21);
  p(O,[[29,27],[35,27],[37,29],[32,31],[28,29]],true);
});
add('mariposa',['mariposa'],['Sus alas suelen mostrar dibujos simétricos.','Pasa por una etapa de oruga.'],'facil',({poly:p,ell:e,rect:r})=>{
  for(const side of [-1,1]) {
    const mir=q=>q.map(([x,y])=>[32+side*(x-32),y]);
    p(O,mir([[31,31],[26,20],[17,13],[11,14],[9,21],[12,31],[20,36],[30,35]]),true);
    p(D,mir([[29,35],[20,33],[13,37],[13,44],[19,50],[26,49],[31,40]]),true);
    p(C,mir([[13,19],[18,18],[25,24],[23,28],[16,26]]));
    p(O,mir([[17,39],[23,36],[27,39],[24,45],[19,46]]));
  }
  r(K,30,26,4,18);r(B,27,21,2,5);r(B,25,19,3,3);r(B,35,21,2,5);r(B,36,19,3,3);
});
add('caracol',['caracol'],['Se desplaza lentamente sobre un pie muscular.','Su concha tiene una espiral.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(T,[[12,43],[19,40],[38,40],[45,35],[46,28],[50,28],[52,36],[54,40],[53,46],[48,49],[18,49],[12,47]],true);
  e(O,28,34,13,13,true);e(D,28,34,9,9);e(O,28,33,7,7);
  p(D,[[25,29],[31,29],[34,33],[33,38],[28,40],[24,37],[24,34],[27,32],[30,34],[29,36],[27,35]]);
  r(T,45,24,2,8);r(T,51,23,2,8);e(B,46,24,2,2,true);e(B,52,23,2,2,true);
  r(K,51,37,2,1);
});
add('rana',['rana'],['Su piel suele ser húmeda.','Tiene patas traseras largas para saltar.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  e(G,21,43,10,7,true);e(G,43,43,10,7,true);
  e(H,32,36,16,12,true);
  e(G,23,25,7,7,true);e(G,41,25,7,7,true);
  eye(21,22);eye(39,22);
  p(G,[[17,40],[22,40],[25,47],[30,49],[29,51],[20,50]],true);
  p(G,[[47,40],[42,40],[39,47],[34,49],[35,51],[44,50]],true);
  p(J,[[21,36],[26,39],[37,39],[43,35],[41,39],[34,42],[27,41]]);
  r(H,27,30,8,2);
});
add('ballena',['ballena'],['Es un mamífero que vive en el océano.','Sale a la superficie para respirar.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(U,[[39,34],[46,31],[49,24],[54,22],[53,29],[57,26],[55,33],[48,39],[42,41]],true);
  e(U,28,35,20,13,true);
  p(L,[[10,38],[18,43],[29,44],[40,40],[46,35],[44,42],[35,48],[21,48],[13,44]],false,true);
  p(V,[[29,38],[35,38],[33,44],[27,47],[25,44]],true);
  eye(15,32);
  r(V,22,18,3,4);r(U,19,15,3,4);r(U,25,13,3,5);
});
add('leon',['león','leon'],['El macho suele tener una gran melena.','Es un felino grande que ruge.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(O,[[41,39],[49,37],[51,30],[53,29],[54,37],[49,43],[41,45]],true);
  e(B,53,28,3,4,true);
  e(O,32,40,13,9,true);
  p(D,[[22,43],[27,43],[27,51],[22,51]],true);
  p(D,[[36,43],[41,43],[41,51],[36,51]],true);
  e(D,26,28,16,16,true);
  p(M,[[13,29],[17,20],[22,17],[20,24],[16,33],[22,41],[16,38]]);
  e(O,26,27,10,10,true);e(O,18,19,3,3,true);e(O,34,19,3,3,true);
  eye(20,25);eye(30,25);
  e(C,25,33,6,4);r(K,23,30,4,2);r(B,24,34,2,2);
});
add('panda',['panda','oso panda'],['Tiene manchas negras alrededor de los ojos.','Se alimenta principalmente de bambú.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  e(B,32,40,14,13,true);e(C,32,38,10,12);
  e(B,20,45,6,7,true);e(B,44,45,6,7,true);
  e(B,20,18,5,5,true);e(B,44,18,5,5,true);
  e(C,32,27,16,12,true);
  e(B,24,26,5,5);e(B,40,26,5,5);
  eye(23,24);eye(38,24);
  r(K,29,30,5,2);r(B,30,33,3,1);
});
add('cocodrilo',['cocodrilo'],['Tiene una mandíbula larga con muchos dientes.','Pasa parte del tiempo en el agua.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(G,[[12,34],[17,37],[27,33],[38,31],[43,27],[49,28],[55,31],[56,36],[49,39],[44,42],[30,44],[22,42],[14,39],[9,30]],true);
  p(J,[[11,32],[18,37],[29,35],[39,33],[45,33],[40,37],[26,40],[17,39]]);
  for(const x of [20,26,32,38])p(J,[[x,35],[x+2,30],[x+4,34]]);
  p(G,[[24,40],[30,41],[29,47],[23,48],[20,46]],true);
  p(G,[[40,39],[46,39],[46,45],[40,47],[37,45]],true);
  eye(44,28);r(B,47,35,8,1);
  for(const x of [48,52])r(C,x,36,1,2);
});
add('pulpo',['pulpo'],['Tiene ocho brazos con ventosas.','Puede cambiar de color para camuflarse.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  const arms=[
    [[22,33],[20,42],[15,46],[11,43],[10,46],[13,50],[19,50],[26,43]],
    [[26,37],[25,46],[20,51],[16,51],[17,54],[23,55],[30,49],[32,40]],
    [[32,37],[31,48],[28,54],[32,55],[36,50],[37,40]],
    [[38,35],[39,45],[43,51],[48,51],[48,54],[41,55],[35,48]],
    [[42,33],[46,41],[52,45],[55,42],[56,46],[52,50],[46,49],[40,42]]
  ];
  for(const q of arms)p(P,q,true);
  p(P,[[22,37],[23,44],[22,48],[20,48],[19,45],[20,39]],true);
  p(P,[[28,39],[29,46],[27,51],[25,50],[26,45],[25,40]],true);
  p(P,[[36,39],[39,44],[40,49],[38,51],[36,48],[34,42]],true);
  e(P,32,28,15,14,true);
  p('#B66B69',[[18,30],[22,37],[30,40],[39,39],[45,34],[42,40],[34,43],[24,41]],false,true);
  eye(23,28);eye(37,28);r(B,30,35,4,1);
  for(const [x,y] of [[15,46],[21,51],[31,50],[42,50],[50,46]])r(C,x,y,2,1);
});
add('abeja',['abeja'],['Recolecta néctar y polen.','Su cuerpo tiene franjas oscuras y amarillas.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  e(L,30,21,7,10,true);e(L,40,21,7,9,true);
  p(U,[[26,15],[31,20],[33,27],[29,25]]);
  p(B,[[46,31],[53,34],[46,37]],true);
  e(O,33,35,16,10,true);
  p(B,[[27,26],[31,25],[33,32],[33,43],[28,45],[28,38]],false,true);
  p(B,[[38,25],[42,27],[45,34],[44,40],[40,44],[39,38]],false,true);
  e(O,19,34,7,8,true);eye(16,30);
  r(B,16,23,2,5);r(B,13,21,4,2);r(B,22,23,2,4);
  r(B,25,44,2,4);r(B,35,44,2,4);
});
add('delfin',['delfín','delfin'],['Es un mamífero marino muy ágil.','Tiene un hocico alargado y respira aire.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(U,[[40,31],[47,29],[52,23],[54,24],[53,30],[57,28],[56,33],[50,37],[44,39]],true);
  p(U,[[25,27],[29,17],[32,17],[36,26],[40,30]],true);
  p(U,[[12,32],[16,29],[20,25],[28,24],[37,27],[45,31],[47,36],[40,41],[29,43],[21,40],[15,37],[10,36]],true);
  p(U,[[11,32],[16,31],[19,33],[16,36],[10,36],[8,35]],true);
  p(L,[[13,36],[22,36],[29,39],[39,38],[46,34],[42,40],[32,43],[23,41]],false,true);
  p(V,[[28,35],[34,35],[32,42],[27,47],[24,46]],true);
  eye(18,30);r(B,11,35,6,1);
});
add('ciervo',['ciervo','venado'],['Los machos de muchas especies tienen astas.','Es un mamífero herbívoro de patas largas.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(M,[[17,24],[14,18],[12,12],[14,12],[18,18],[20,18],[20,12],[22,12],[23,21]],true);
  p(M,[[25,23],[27,17],[28,11],[30,11],[30,17],[34,14],[35,16],[30,22]],true);
  p(O,[[39,34],[46,32],[50,34],[47,38],[42,40]],true);
  e(O,33,38,13,8,true);
  p(M,[[23,40],[27,40],[26,52],[22,53]],true);
  p(M,[[38,40],[42,40],[44,52],[40,53]],true);
  p(O,[[20,24],[26,23],[29,29],[28,38],[23,39],[20,32],[15,30]],true);
  p(O,[[16,24],[12,19],[17,19],[21,23],[25,19],[29,19],[27,25]],true);
  eye(18,25);r(B,14,29,4,2);
  for(const [x,y] of [[32,34],[37,33],[40,36]])r(C,x,y,2,2);
});
add('koala',['koala'],['Es un marsupial australiano.','Suele alimentarse de hojas de eucalipto.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  e(U,32,41,13,12,true);e(L,32,41,8,9);
  e(U,21,48,6,5,true);e(U,43,48,6,5,true);
  e(U,17,23,8,8,true);e(U,47,23,8,8,true);
  e(T,17,23,5,5);e(T,47,23,5,5);
  e(U,32,28,16,12,true);
  eye(22,26);eye(39,26);
  e(B,32,30,4,6,true);r(M,30,26,2,3);
  r(B,29,37,6,1);
});
add('pato',['pato'],['Tiene patas palmeadas para nadar.','Su pico es ancho y suele ser anaranjado.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(O,[[23,46],[29,46],[30,51],[24,53],[19,52]],true);
  p(O,[[35,46],[40,46],[44,51],[35,53]],true);
  p(H,[[13,34],[9,29],[19,32],[26,32],[33,34],[43,32],[48,38],[44,44],[33,48],[20,45]],true);
  e(G,37,26,10,11,true);
  p(O,[[45,26],[54,27],[56,30],[48,33],[44,31]],true);
  eye(38,22);
  p(J,[[19,36],[25,34],[36,36],[39,40],[31,44],[22,42]],true);
  p(G,[[22,37],[29,36],[35,38],[29,40],[23,40]]);
  r(C,30,33,12,2);
});
add('erizo',['erizo'],['Tiene el dorso cubierto de púas.','Puede enrollarse para protegerse.'],'facil',({poly:p,ell:e,rect:r,eye})=>{
  p(B,[[12,39],[12,32],[15,28],[14,24],[19,25],[21,20],[25,22],[29,17],[33,20],[37,17],[41,22],[46,22],[46,27],[50,30],[49,39],[42,46],[22,47]],true);
  p(M,[[15,33],[20,27],[25,27],[29,22],[34,25],[39,22],[43,27],[47,29],[42,35],[31,39],[20,39]]);
  for(const [x,y] of [[20,29],[27,26],[34,25],[40,28],[24,34],[32,32]])p(T,[[x,y],[x+2,y-2],[x+2,y+2],[x,y+3]]);
  e(T,43,39,9,7,true);
  p(T,[[45,34],[51,37],[56,41],[52,44],[45,45]],true);
  eye(46,36);r(K,53,39,3,2);
  r(B,22,45,6,3);r(B,38,45,6,3);
});
function svg(a) {
  let s='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" shape-rendering="crispEdges">\n';
  for(let y=0;y<64;y++)for(let x=0;x<64;) {
    const c=a[y][x];let end=x+1;while(end<64&&a[y][end]===c)end++;
    if(c)s+=`  <rect x="${x*8}" y="${y*8}" width="${(end-x)*8}" height="8" fill="${c}"/>\n`;
    x=end;
  }
  return s+'</svg>\n';
}
const write=(p,s)=>fs.writeFileSync(p,s,{flag:process.argv.includes('--actualizar')?'w':'wx'});
if(art.length!==20)throw Error('Se requieren 20 ilustraciones');
fs.mkdirSync(path.join(dir,'animales'),{recursive:true});
for(const it of art)write(path.join(dir,'animales',it.id+'.svg'),svg(it.pix));
const rows=art.map(({id,respuestas,pistas,dificultad})=>({id,imagen:path.relative(root,path.join(dir,'animales',id+'.svg')).split(path.sep).join('/'),categoria:'animales',respuestas,pistas,dificultad}));
write(path.join(dir,'registros.json'),JSON.stringify(rows,null,2)+'\n');

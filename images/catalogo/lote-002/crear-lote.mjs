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
function add(id,respuestas,pistas,dificultad,draw) {
  const c=canvas(); draw(c);
  art.push({id,respuestas,pistas,dificultad,pix:c.a});
}
const F='#C54F3E', S='#943B33', Q='#E98265', Y='#E8B84D', A='#F5D681',
 Z='#76509A', X='#533B72', E='#A486BC', N='#6E9A51', I='#3D6844', VV='#A7C46A',
 CH='#69412E', CC='#A76A40', CR='#F2DEC1';
add('manzana',['manzana','manzana roja'],['Crece en árboles de clima templado.','Suele tener semillas en un centro duro.'],'facil',({poly:p,ell:e,rect:r})=>{
  p(M,[[30,24],[31,17],[35,13],[37,14],[34,23]],true);
  p(N,[[34,19],[38,14],[45,14],[41,19],[36,21]],true);
  p(F,[[31,25],[25,21],[18,22],[13,27],[12,35],[15,43],[21,50],[27,51],[32,48],[38,51],[45,47],[50,39],[51,30],[47,24],[41,21],[36,22]],true);
  p(S,[[13,36],[19,43],[26,46],[33,44],[39,46],[47,39],[50,33],[48,43],[42,49],[37,51],[32,48],[26,51],[20,49],[15,43]],false,true);
  p(Q,[[17,30],[20,25],[26,24],[24,27],[20,28],[19,34]],false,true);
});
add('platano',['plátano','banana','platano'],['Crece en racimos en plantas tropicales.','Su piel suele volverse amarilla al madurar.'],'facil',({poly:p,rect:r})=>{
  p(M,[[45,16],[49,14],[52,17],[49,23],[44,23]],true);
  p(Y,[[11,30],[15,34],[22,37],[30,37],[37,33],[43,26],[46,19],[49,21],[49,30],[46,39],[39,46],[29,50],[21,49],[14,45],[10,39]],true);
  p(D,[[12,38],[20,44],[30,46],[39,42],[46,34],[43,42],[37,47],[28,49],[19,47],[14,43]],false,true);
  p(A,[[16,35],[24,39],[32,38],[40,32],[36,39],[28,42],[20,41]],false,true);
  r(B,10,30,3,3);
});
add('uvas',['uvas','racimo de uvas'],['Suelen crecer agrupadas en una vid.','Con ellas se puede preparar pasas.'],'facil',({poly:p,ell:e})=>{
  p(M,[[30,23],[31,15],[36,11],[39,12],[35,17],[35,24]],true);
  p(N,[[33,19],[26,14],[20,15],[22,20],[28,23]],true);
  for(const [x,y] of [[24,27],[39,27],[20,35],[33,35],[44,35],[26,43],[39,43],[32,50]]) {
    e(Z,x,y,6,6,true);e(X,x+2,y+2,3,3);e(E,x-2,y-2,2,2);
  }
});
add('pina',['piña','pina tropical'],['Tiene una corona de hojas rígidas.','Su exterior presenta una piel gruesa con ojos.'],'facil',({poly:p,ell:e,rect:r})=>{
  p(I,[[26,26],[16,14],[24,16],[28,20],[27,10],[32,15],[35,9],[38,18],[46,13],[41,23],[36,28]],true);
  p(N,[[28,24],[25,16],[32,21],[35,13],[36,23],[40,19],[35,27]]);
  e(Y,32,37,13,16,true);
  p(D,[[21,41],[27,48],[36,49],[43,43],[42,49],[36,53],[28,53],[22,49]],false,true);
  for(const [x,y] of [[26,29],[34,29],[22,35],[30,35],[38,35],[26,42],[34,42]]) {
    p(D,[[x,y],[x+3,y+3],[x,y+6],[x-3,y+3]],false,true);
    r(A,x-1,y+1,2,2,true);
  }
});
add('sandia',['sandía','sandia'],['Tiene mucha agua en su pulpa.','Su interior suele ser rojo y contiene semillas oscuras.'],'facil',({poly:p,rect:r})=>{
  p(I,[[10,31],[51,20],[55,28],[53,38],[47,46],[38,51],[27,52],[17,47],[12,40]],true);
  p(N,[[12,33],[51,22],[53,29],[50,38],[44,45],[35,49],[25,48],[17,43]],false,true);
  p(C,[[12,31],[51,20],[52,28],[48,36],[42,42],[34,46],[24,45],[17,40]],false,true);
  p(F,[[11,30],[50,19],[49,28],[45,35],[39,40],[31,43],[23,41],[17,37]],true);
  p(Q,[[15,30],[46,22],[41,27],[24,33]],false,true);
  for(const [x,y] of [[23,34],[32,31],[40,28],[32,38]])r(B,x,y,2,3,true);
});
add('zanahoria',['zanahoria','zanahoria naranja'],['Crece bajo tierra.','Su raíz suele ser naranja y alargada.'],'facil',({poly:p,rect:r})=>{
  p(I,[[34,23],[31,16],[33,11],[37,17],[40,10],[43,12],[42,19],[49,15],[51,18],[43,26]],true);
  p(N,[[35,22],[34,15],[39,21],[46,17],[41,24]]);
  p(O,[[12,51],[17,38],[23,27],[29,22],[37,22],[43,26],[44,31],[39,37],[27,45],[16,51]],true);
  p(D,[[14,50],[26,42],[37,34],[42,28],[42,33],[35,40],[23,47]],false,true);
  p('#F2AD59',[[19,39],[25,29],[30,25],[36,25],[30,29],[24,34]],false,true);
  for(const [x,y] of [[28,30],[23,37],[34,34],[19,44]])r(D,x,y,5,2,true);
});
add('brocoli',['brócoli','brocoli'],['Se come principalmente su parte superior antes de florecer.','Tiene un tallo grueso y ramificaciones verdes.'],'facil',({poly:p,ell:e,rect:r})=>{
  p(N,[[25,51],[27,37],[21,30],[25,26],[32,34],[38,26],[43,29],[36,39],[39,50]],true);
  p(I,[[32,49],[32,37],[27,31],[32,33],[36,36],[35,49]]);
  for(const [x,y] of [[17,28],[24,21],[35,20],[45,26],[34,29],[24,30]]) {
    e(I,x,y,8,7,true);e(N,x-1,y-2,6,4);r(VV,x-3,y-4,3,2);
  }
});
add('berenjena',['berenjena','berenjena morada'],['Pertenece a la familia de las solanáceas.','A menudo tiene piel morada brillante.'],'facil',({poly:p})=>{
  p(X,[[13,46],[12,40],[16,33],[25,27],[34,23],[40,20],[46,24],[47,30],[43,38],[35,46],[25,50],[17,50]],true);
  p(Z,[[15,40],[20,34],[30,28],[39,24],[43,27],[40,33],[33,39],[23,44],[17,45]]);
  p(E,[[18,36],[24,30],[33,27],[30,30],[22,35]],false,true);
  p(I,[[34,24],[39,20],[42,16],[46,15],[47,18],[44,22],[48,26],[42,27],[39,31],[38,26]],true);
  p(N,[[38,23],[42,20],[44,17],[45,18],[42,24]]);
});
add('maiz',['maíz','maiz','mazorca de maíz'],['Sus granos crecen alineados en una mazorca.','Las hojas exteriores envuelven los granos.'],'media',({poly:p,ell:e,rect:r})=>{
  e(Y,32,30,11,21,true);
  for(let y=15;y<45;y+=5)for(let x=24;x<41;x+=5) {
    if(((x+2-32)/10)**2+((y+2-30)/20)**2<.85){r(A,x,y,3,3,true);r(O,x+3,y+2,1,2,true);}
  }
  p(I,[[28,53],[17,44],[13,32],[17,34],[25,41],[31,47],[39,36],[50,29],[47,40],[40,49],[34,53]],true);
  p(N,[[17,36],[25,43],[31,51],[24,47],[19,42]]);
  p(N,[[34,49],[42,38],[47,34],[42,44]]);
});
add('champiñon'.normalize('NFD').replace(/[\u0300-\u036f]/g,''),['champiñón','champinon','seta de champiñón'],['Crece como parte de un hongo.','Tiene un sombrero redondeado y un pie claro.'],'media',({poly:p,rect:r})=>{
  p(T,[[27,30],[38,30],[38,39],[42,47],[37,51],[26,51],[23,47],[27,39]],true);
  p(C,[[28,33],[34,33],[34,43],[37,47],[28,47]]);
  p(M,[[11,31],[17,22],[23,17],[32,15],[41,18],[48,24],[52,32],[47,36],[36,38],[21,37],[13,35]],true);
  p(T,[[14,29],[20,22],[27,19],[36,19],[43,24],[46,30],[36,32],[23,32]]);
  r(C,23,23,9,3);r(B,18,34,27,2,true);
});

add('dona',['dona','rosquilla glaseada'],['Se fríe y suele llevar glaseado.','Su forma clásica tiene un agujero central.'],'facil',({ell:e,rect:r})=>{
  e(D,32,34,21,15,true);
  e(O,32,30,20,13,true);
  e(P,32,28,18,11);
  e(K,32,30,7,5);e(D,32,32,5,3);
  for(const [x,y,c] of [[17,27,A],[23,21,Z],[39,20,N],[45,27,A],[39,36,Z],[22,35,N]])r(c,x,y,3,2);
  e(null,32,29,4,2);
});
add('tarta',['tarta','pastel en porción'],['Suele servirse en porciones en celebraciones.','Esta porción tiene capas de bizcocho y crema.'],'facil',({poly:p,rect:r,ell:e})=>{
  p(T,[[12,29],[43,19],[52,27],[52,44],[22,52],[12,44]],true);
  p(Y,[[14,31],[23,36],[50,29],[50,35],[23,43],[14,38]]);
  p(P,[[14,38],[23,43],[50,36],[50,39],[23,47],[14,42]]);
  p(Y,[[15,43],[23,48],[50,40],[50,43],[22,50],[15,46]]);
  p(C,[[12,28],[41,17],[52,25],[52,30],[22,39],[12,34]],true);
  p(W,[[15,28],[41,19],[49,25],[22,34]]);
  e(F,34,22,4,4,true);r(N,34,16,2,4);
});
add('helado',['helado','helado en cono'],['Se sirve frío y se derrite con el calor.','Aquí se sostiene en un cono comestible.'],'facil',({poly:p,ell:e,rect:r})=>{
  p(O,[[19,32],[44,32],[34,54],[30,54]],true);
  p(D,[[35,35],[42,34],[33,52],[31,51]]);
  for(const [x,y] of [[23,36],[28,41],[32,46],[31,36],[36,40]])r(T,x,y,4,2,true);
  e(P,32,24,16,13,true);
  p(F,[[17,27],[23,33],[33,35],[43,30],[47,26],[44,34],[34,38],[24,36]],false,true);
  p(C,[[20,21],[25,15],[33,13],[37,15],[28,17],[23,22]],false,true);
});
add('galleta',['galleta','galleta con chispas'],['Se hornea y suele ser crujiente.','Tiene trocitos oscuros de chocolate en la masa.'],'facil',({poly:p,ell:e})=>{
  p(D,[[13,28],[19,20],[30,17],[41,19],[49,25],[52,35],[49,43],[40,49],[28,51],[18,46],[12,39]],true);
  p(O,[[14,28],[21,21],[30,19],[40,21],[47,26],[49,34],[44,41],[35,46],[24,46],[16,39]]);
  p(Y,[[17,28],[22,23],[30,21],[36,23],[26,26],[21,32]]);
  for(const [x,y] of [[23,30],[36,26],[42,34],[30,39],[19,37]]) {
    p(CH,[[x,y],[x+4,y],[x+5,y+3],[x+2,y+5],[x-1,y+3]]);
  }
});
add('chocolate',['chocolate','tableta de chocolate'],['Se elabora a partir del cacao.','Esta tableta está dividida en pequeños cuadrados.'],'facil',({poly:p})=>{
  p(CH,[[11,29],[35,13],[53,25],[53,31],[29,48],[11,35]],true);
  p(CC,[[12,29],[29,41],[29,46],[12,34]]);
  p(CH,[[29,41],[52,26],[52,30],[29,46]]);
  p(CC,[[11,29],[35,13],[53,25],[29,42]],true);
  const point=(u,v)=>[11+24*u+18*v,29-16*u+13*v];
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const u=i/3+.035,v=j/2+.05,U=(i+1)/3-.035,V=(j+1)/2-.05;
    p(CH,[point(u,v),point(U,v),point(U,V),point(u,V)]);
    p('#BB8154',[point(u+.02,v+.02),point(U-.03,v+.02),point(U-.06,V-.10),point(u+.02,V-.10)]);
  }
});
add('pizza',['pizza','porción de pizza'],['Suele llevar queso fundido sobre una masa.','Esta porción tiene forma triangular.'],'facil',({poly:p,ell:e,rect:r})=>{
  p(D,[[11,48],[29,14],[52,25],[54,31],[17,53]],true);
  p(Y,[[12,47],[29,17],[51,26],[49,33],[17,49]],true);
  p(F,[[15,44],[29,19],[49,27],[45,32],[20,46]]);
  p(A,[[18,42],[30,21],[46,27],[40,32],[23,42]]);
  p(O,[[26,17],[29,12],[39,15],[49,20],[54,25],[51,30],[45,27],[34,22]],true);
  p(Y,[[29,16],[36,16],[47,22],[44,24],[33,20]]);
  for(const [x,y] of [[29,27],[23,36],[37,29]])e(F,x,y,3,3);
});
add('hamburguesa',['hamburguesa','hamburguesa de carne'],['Se sirve entre dos mitades de pan.','En el centro suele llevar una pieza de carne picada.'],'facil',({poly:p,rect:r})=>{
  p(D,[[12,39],[51,39],[51,46],[45,51],[20,51],[13,47]],true);
  p(Y,[[14,42],[49,42],[47,46],[20,47]]);
  p(CH,[[12,34],[51,34],[53,39],[48,44],[17,43],[11,39]],true);
  p(Y,[[13,33],[50,33],[47,38],[37,37],[32,42],[24,37],[14,38]],true);
  p(F,[[13,29],[51,29],[51,34],[42,36],[29,34],[15,35]],true);
  p(N,[[11,28],[18,25],[45,25],[53,29],[50,33],[44,31],[38,34],[31,31],[23,34],[17,31],[12,33]],true);
  p(O,[[12,26],[15,20],[22,15],[31,13],[41,15],[48,19],[52,26],[51,29],[13,29]],true);
  p(Y,[[16,23],[22,17],[31,15],[39,17],[33,20],[22,24]]);
  for(const [x,y] of [[23,20],[31,17],[37,22],[43,20]])r(C,x,y,3,2);
});
add('sushi',['sushi','sushi maki'],['Es una preparación japonesa con arroz avinagrado.','Esta versión lleva una lámina oscura de alga alrededor.'],'media',({poly:p,ell:e})=>{
  p(B,[[13,27],[19,21],[45,21],[51,28],[51,42],[44,49],[22,49],[13,42]],true);
  p(I,[[15,29],[21,32],[45,31],[49,28],[49,41],[43,46],[23,46],[15,40]]);
  p(J,[[37,34],[49,29],[49,41],[43,45],[37,46]]);
  e(C,32,27,19,10,true);e(W,31,25,15,7);
  e(I,32,26,8,5);e(P,31,26,5,3);e(N,36,26,3,3);
});
add('taco',['taco','taco mexicano'],['Se come dentro de una tortilla doblada.','Puede llevar carne, verduras y salsa.'],'facil',({poly:p,ell:e,rect:r})=>{
  p(D,[[10,39],[13,29],[20,22],[31,19],[43,21],[50,27],[54,36],[50,44],[20,49]],true);
  p(N,[[13,36],[17,27],[22,27],[27,22],[32,24],[38,21],[44,25],[49,25],[52,32],[48,39],[20,44]],true);
  for(const [x,y,c] of [[21,29,F],[31,25,CH],[39,28,P],[46,30,F],[26,33,CH]])r(c,x,y,5,4);
  p(Y,[[10,41],[15,36],[24,34],[33,32],[42,30],[50,31],[53,35],[48,43],[39,48],[24,51],[15,47]],true);
  p(O,[[14,43],[26,47],[38,45],[49,38],[46,44],[36,48],[23,49]],false,true);
  for(const [x,y] of [[22,39],[33,36],[39,40],[29,43]])r(D,x,y,3,2,true);
});
add('espaguetis',['espaguetis','espagueti con tomate'],['Es una pasta larga y fina.','Aquí se sirve en un plato con salsa de tomate.'],'media',({poly:p,ell:e})=>{
  e(VV,32,39,23,12,true);e(L,32,37,22,10);e(C,32,36,17,7);
  e(O,32,32,16,9,true);
  for(const y of [26,30,34,38]) {
    p(A,[[18,y+2],[23,y-2],[34,y-3],[44,y],[46,y+2],[37,y],[26,y],[20,y+4]]);
  }
  e(F,32,26,9,5,true);
  p(Q,[[26,25],[31,22],[37,24],[31,25]]);
  p(N,[[31,23],[28,19],[32,20],[35,18],[35,22]],true);
});

function svg(a) {
  let s='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" shape-rendering="crispEdges">\n';
  for(let y=0;y<64;y++)for(let x=0;x<64;) {
    const c=a[y][x];let end=x+1;while(end<64&&a[y][end]===c)end++;
    if(c)s+='  <rect x="'+(x*8)+'" y="'+(y*8)+'" width="'+((end-x)*8)+'" height="8" fill="'+c+'"/>\n';
    x=end;
  }
  return s+'</svg>\n';
}
if(art.length!==20)throw Error('Se requieren 20 ilustraciones');
const write=(p,s)=>fs.writeFileSync(p,s,{flag:process.argv.includes('--actualizar')?'w':'wx'});
fs.mkdirSync(path.join(dir,'comida'),{recursive:true});
for(const it of art)write(path.join(dir,'comida',it.id+'.svg'),svg(it.pix));
const rows=art.map(({id,respuestas,pistas,dificultad})=>({id,imagen:path.relative(root,path.join(dir,'comida',id+'.svg')).split(path.sep).join('/'),categoria:'comida',respuestas,pistas,dificultad}));
write(path.join(dir,'registros.json'),JSON.stringify(rows,null,2)+'\n');

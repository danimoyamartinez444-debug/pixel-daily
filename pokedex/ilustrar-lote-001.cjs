// Dibujos originales sobre una cuadrícula de 48 × 48. Las coordenadas son píxeles.
const fs = require('node:fs');
const path = require('node:path');
const N = 48, ink = '#253047';
let pixels;
function reset(){ pixels = Array.from({length:N},()=>Array(N).fill(null)); }
function dot(x,y,c){ x=Math.round(x); y=Math.round(y); if(x>=0&&y>=0&&x<N&&y<N) pixels[y][x]=c; }
function rect(x,y,w,h,c){ for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) dot(i,j,c); }
function oval(x,y,rx,ry,c){ for(let j=Math.floor(y-ry);j<=y+ry;j++) for(let i=Math.floor(x-rx);i<=x+rx;i++) if(((i-x)/rx)**2+((j-y)/ry)**2<=1) dot(i,j,c); }
function poly(points,c){
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i], [d,e]=points[j];
      if((b>y+.5)!=(e>y+.5) && x+.5<(d-a)*(y+.5-b)/(e-b)+a) inside=!inside;
    }
    if(inside) dot(x,y,c);
  }
}
function line(x,y,a,b,c){ let dx=Math.abs(a-x),dy=-Math.abs(b-y),sx=x<a?1:-1,sy=y<b?1:-1,err=dx+dy;
  for(;;){dot(x,y,c); if(x===a&&y===b)break; let e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}
}
function eye(x,y,c='#a93650'){rect(x-1,y-2,4,5,ink);rect(x,y-1,2,3,c);dot(x,y-1,'#fff4d7');}
function save(n){
  const original=pixels.map(r=>r.slice());
  for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(!original[y][x]){
    if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>original[y+b]?.[x+a])) pixels[y][x]=ink;
  }
  const groups=new Map();
  for(let y=0;y<N;y++) for(let x=0;x<N;){
    const c=pixels[y][x]; if(!c){x++;continue;} let end=x+1;while(end<N&&pixels[y][end]===c)end++;
    groups.set(c,(groups.get(c)||'')+`M${x} ${y}h${end-x}v1H${x}z`);x=end;
  }
  const data=require('./data/catalogo.json')[n-1];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="192" height="192" shape-rendering="crispEdges"><title>${data.nombre}</title>`+
    [...groups].map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join('')+'</svg>\n';
  fs.mkdirSync(path.join(__dirname,'assets'),{recursive:true});
  fs.writeFileSync(path.join(__dirname,'assets',data.ilustracion),svg);
}
const teal='#53b7a3', light='#91dbc0', deep='#327d79', leaf='#539b4d', lime='#a4cc60', darkleaf='#327451', pink='#e86f89', gold='#f5c55c';
function planta(n){
  const big=n===3;
  // Cola, patas posteriores y cuerpo
  poly([[35,26],[44,23],[42,30],[35,33]],deep);
  oval(32,32,5,6,deep); oval(26,27,big?15:13,10,teal);
  oval(24,24,10,5,light);
  // Bulbo, capullo o flor
  if(n===1){
    poly([[19,22],[19,14],[25,10],[30,7],[34,12],[39,16],[36,23]],darkleaf);
    poly([[21,20],[23,14],[30,8],[28,18]],lime);
    poly([[29,20],[32,11],[37,16],[35,21]],leaf);
  } else {
    poly([[17,24],[20,15],[15,11],[25,13],[29,7],[33,13],[42,10],[37,19],[38,24]],darkleaf);
    poly([[18,19],[24,15],[29,20],[36,15],[34,22]],lime);
    if(n===2){
      poly([[23,14],[22,9],[27,4],[32,6],[35,11],[32,16]],pink);
      rect(27,7,3,5,'#ffb0ac');
    }else{
      [[19,9],[25,6],[34,7],[40,12],[32,16],[22,15]].forEach(([x,y])=>oval(x,y,5,3,pink));
      oval(29,11,5,4,gold);rect(27,9,3,2,'#ffe49b');
    }
  }
  oval(18,34,4,5,deep); oval(33,34,4,5,teal);
  poly([[11,26],[10,17],[16,21],[22,20],[26,17],[27,27]],teal);
  oval(18,28,12,8,teal);oval(16,25,9,4,light);
  eye(10,27);eye(23,27);
  line(14,32,20,32,deep);
  [[15,21],[19,24],[26,30],[30,27],[35,30]].forEach(([x,y])=>poly([[x,y],[x+3,y+1],[x+1,y+3]],deep));
  oval(12,35,4,4,teal);rect(10,38,5,1,light);rect(31,38,5,1,light);
}
function lagarto(n){
  const red=n===5, wing=n===6, main=red?'#d85c48':'#f18b45', hi=red?'#f68d61':'#ffb66b', shade='#b74b3d';
  if(wing){
    poly([[19,13],[17,7],[20,10],[23,11]],main);
    poly([[25,12],[29,7],[29,15]],main);
    poly([[22,24],[15,6],[6,9],[3,23],[10,18],[15,25]],shade);
    poly([[19,22],[14,9],[8,11],[5,20],[11,16]],'#489e9c');
    poly([[28,23],[32,7],[41,4],[44,19],[38,15],[33,24]],shade);
    poly([[31,21],[34,10],[40,7],[42,17],[37,13]],'#5dbbb2');
  }
  poly([[26,31],[34,33],[39,28],[41,22],[44,25],[42,33],[35,38],[26,38]],main);
  poly([[39,24],[37,19],[41,20],[43,14],[45,20],[46,24],[43,27]],'#e85c38');
  poly([[40,24],[42,19],[44,23],[43,26]],gold);
  oval(23,29,8,10,main);oval(20,30,4,7,'#ffd18a');
  oval(17,36,5,4,shade);oval(26,37,5,3,main);
  poly([[17,23],[15,14],[20,9],[27,10],[31,16],[29,22],[24,25]],main);
  if(red)poly([[24,11],[26,6],[29,12]],main);
  oval(18,17,7,5,hi);eye(19,15,'#328b92');
  line(14,20,21,21,shade);
  poly([[25,24],[30,26],[32,31],[29,33],[26,29]],main);
  rect(14,38,5,1,'#ffe0a6');rect(25,39,4,1,'#ffe0a6');
}
function tortuga(n){
  const main=n===8?'#6caddc':'#76c5df', sh='#4486b0', hi='#b1e2e8', shell='#ae7549';
  if(n===9){
    poly([[25,23],[26,12],[30,9],[33,11],[30,25]],'#8ea8bc');
    poly([[32,24],[36,12],[40,12],[42,15],[36,27]],'#8ea8bc');
    rect(28,10,4,3,ink);rect(37,13,4,3,ink);
  }
  if(n===8){
    poly([[15,17],[10,7],[16,10],[20,17]],hi);
    poly([[18,16],[19,8],[23,5],[23,12],[21,17]],hi);
    oval(36,31,6,6,sh);oval(38,28,4,4,hi);
    poly([[39,27],[41,22],[44,23],[43,28],[39,31]],hi);
  } else {oval(36,33,5,4,main);}
  oval(27,27,11,12,'#e1bb79');oval(28,26,9,10,shell);
  poly([[25,19],[32,20],[35,25],[30,30],[24,27]],'#d79a5b');
  line(24,27,30,30,'#795841');line(30,30,32,35,'#795841');
  oval(21,29,5,8,'#efd198');oval(17,35,5,4,main);oval(30,36,5,4,main);
  oval(18,27,4,5,sh);oval(15,18,8,8,main);oval(13,15,6,4,hi);
  eye(11,18,'#8f4666');line(10,23,16,24,sh);
  oval(23,27,4,3,main);rect(14,38,5,1,hi);rect(29,39,4,1,hi);
}
function oruga(aguijon){
  const base=aguijon?'#c7a263':'#7fc957', sh=aguijon?'#a27649':'#429b59', hi=aguijon?'#ead190':'#b4e878';
  [[35,33,4],[29,33,6],[23,30,7],[17,25,7]].forEach(([x,y,r])=>{
    oval(x,y,r,r,sh);oval(x-1,y-2,r-1,r-2,base);rect(x-3,y-4,3,2,hi);
  });
  [[20,34],[27,38],[34,37]].forEach(([x,y])=>oval(x,y,2,2,gold));
  oval(13,19,8,8,base);oval(11,16,5,4,hi);
  if(aguijon) poly([[11,13],[12,7],[16,13]],'#eee1b8');
  else {poly([[10,13],[7,7],[10,5],[14,11],[18,6],[20,8],[16,15]],'#e76668');}
  eye(8,19,'#36516b');oval(15,22,3,2,gold);
}
function capullo(veneno){
  const a=veneno?'#dfb348':'#78b849',b=veneno?'#aa7837':'#4a883e',c=veneno?'#f5d875':'#b0d46a';
  poly([[13,12],[23,5],[32,10],[35,20],[30,31],[20,40],[16,32],[17,24]],b);
  poly([[14,12],[23,7],[30,11],[26,20],[18,23]],a);
  poly([[18,25],[29,18],[33,20],[27,30],[20,36]],a);
  poly([[17,12],[23,9],[27,11],[19,16]],c);
  poly([[19,26],[27,22],[24,27],[19,30]],c);
  line(15,17,21,19,ink);line(21,19,25,16,ink);dot(19,18,'#fff1c8');
}
function mariposa(){
  const edge='#605889', wing='#b9b8e3', hi='#e7e5f5';
  poly([[22,21],[15,8],[6,5],[3,11],[6,22],[15,27]],edge);
  poly([[20,21],[14,10],[7,8],[6,13],[9,21],[15,24]],wing);
  poly([[25,21],[32,8],[41,5],[45,11],[42,22],[33,27]],edge);
  poly([[27,21],[34,10],[41,8],[42,13],[39,21],[33,24]],wing);
  oval(14,30,7,7,edge);oval(14,29,5,5,wing);oval(34,30,7,7,edge);oval(34,29,5,5,wing);
  line(7,13,19,22,edge);line(13,10,15,21,edge);line(40,13,28,22,edge);line(35,10,33,21,edge);
  rect(8,10,3,2,hi);rect(37,10,3,2,hi);
  oval(24,26,4,9,'#827bb9');oval(24,17,6,5,'#a39cda');
  line(20,14,16,8,ink);line(27,14,31,8,ink);
  oval(21,17,2,3,pink);oval(27,17,2,3,pink);
}
function avispa(){
  const wing='#c1e0e9';
  poly([[22,23],[13,10],[7,9],[7,16],[17,25]],'#839cb5');
  poly([[20,22],[13,12],[9,11],[10,16]],wing);
  poly([[25,22],[30,10],[37,7],[38,13],[31,23]],'#839cb5');
  poly([[27,21],[32,12],[36,9],[35,15]],wing);
  poly([[25,29],[34,29],[37,36],[32,40],[26,36]],gold);
  poly([[28,33],[36,33],[37,36],[30,37]],ink);
  poly([[34,38],[40,43],[33,40]],'#d8dce2');
  oval(23,24,6,7,gold);rect(20,26,7,3,ink);
  oval(19,17,6,5,gold);oval(16,17,3,4,pink);
  poly([[17,24],[11,25],[5,35],[14,30]],'#d8dce2');
  poly([[29,24],[35,23],[42,31],[34,29]],'#d8dce2');
  line(16,13,13,9,ink);line(21,13,22,9,ink);
}
function ave(n){
  const adult=n>16, red=n===18?'#db674c':'#b47648', tan='#d2a263', cream='#f1d59a', dark='#83583d';
  poly([[30,27],[43,21],[40,31],[31,34]],dark);
  poly([[32,28],[41,24],[38,29]],tan);
  oval(24,28,12,10,tan);oval(20,29,8,7,cream);
  poly([[22,23],[29,20],[37,22],[33,30],[25,33],[20,29]],dark);
  poly([[23,24],[30,22],[34,23],[29,28],[23,30]],red);
  line(25,28,31,25,tan);
  oval(16,18,8,7,tan);oval(14,19,6,4,cream);
  if(n===18){
    poly([[12,13],[17,7],[25,6],[36,10],[42,16],[32,13],[25,12],[20,16]],red);
    line(22,9,33,12,'#f3bb64');
    poly([[30,29],[43,26],[40,31],[34,34]],red);
  }else if(n===17){
    poly([[12,13],[17,8],[29,8],[35,13],[25,12],[21,16]],red);
  }else poly([[12,13],[17,8],[22,10],[22,16]],red);
  poly([[9,18],[4,21],[10,22],[13,20]],gold);
  poly([[12,16],[19,15],[21,17],[15,19]],dark);eye(14,17,'#483b38');
  line(19,35,18,39,dark);line(18,39,14,40,dark);
  line(27,35,27,39,dark);line(27,39,31,40,dark);
}
function rata(n){
  const big=n===20, main=big?'#b68551':'#9666bb', sh=big?'#88613e':'#68498c', hi=big?'#e1b779':'#c39be0', cream='#f1d9a8';
  // Cola curva en escalones
  [[35,30,4,3],[40,27,3,4],[41,22,3,3],[38,19,3,3],[35,20,2,2]].forEach(([x,y,a,b])=>oval(x,y,a,b,'#d58c9b'));
  oval(27,28,big?12:10,9,sh);oval(25,26,10,7,main);
  oval(31,34,5,4,main);oval(19,35,5,3,main);
  oval(14,24,9,7,main);
  oval(14,16,4,5,sh);oval(14,16,2,3,pink);
  oval(21,18,4,5,main);oval(21,17,2,3,pink);
  oval(10,27,6,4,cream);rect(8,29,4,4,'#fff1ce');
  if(big){
    rect(8,28,5,6,'#fff1ce');line(10,30,10,33,sh);
    line(7,26,2,23,cream);line(7,28,2,29,cream);
  }
  eye(12,22,'#bb4354');dot(6,25,ink);
  rect(23,21,4,2,hi);line(7,27,3,26,sh);
}
for(let n=1;n<=20;n++){
  reset();
  if(n<=3)planta(n);else if(n<=6)lagarto(n);else if(n<=9)tortuga(n);
  else if(n===10||n===13)oruga(n===13);
  else if(n===11||n===14)capullo(n===14);
  else if(n===12)mariposa();else if(n===15)avispa();
  else if(n<=18)ave(n);else rata(n);
  save(n);
}

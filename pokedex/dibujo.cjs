// Cuadrícula de dibujo compartida por los lotes nuevos.
const fs = require('node:fs');
const path = require('node:path');
const catalogo = require('./data/catalogo.json');
const N=48, tinta='#253047';
let p;
function limpiar(){p=Array.from({length:N},()=>Array(N).fill(null));}
function punto(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<N&&y<N)p[y][x]=c;}
function caja(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)punto(i,j,c);}
function elipse(x,y,a,b,c){for(let j=Math.floor(y-b);j<=y+b;j++)for(let i=Math.floor(x-a);i<=x+a;i++)if(((i-x)/a)**2+((j-y)/b)**2<=1)punto(i,j,c);}
function pol(v,c){for(let y=0;y<N;y++)for(let x=0;x<N;x++){let dentro=false;for(let i=0,j=v.length-1;i<v.length;j=i++){const [a,b]=v[i],[d,e]=v[j];if((b>y+.5)!=(e>y+.5)&&x+.5<(d-a)*(y+.5-b)/(e-b)+a)dentro=!dentro;}if(dentro)punto(x,y,c);}}
function trazo(x,y,a,b,c){[x,y,a,b]=[x,y,a,b].map(Math.round);let dx=Math.abs(a-x),dy=-Math.abs(b-y),sx=x<a?1:-1,sy=y<b?1:-1,e=dx+dy;for(;;){punto(x,y,c);if(x===a&&y===b)break;const t=2*e;if(t>=dy){e+=dy;x+=sx;}if(t<=dx){e+=dx;y+=sy;}}}
function ojo(x,y,c='#a93650'){caja(x-1,y-2,4,5,tinta);caja(x,y-1,2,3,c);punto(x,y-1,'#fff4d7');}
function guardar(n){
  if(n<21||n>151)throw Error('Número fuera del lote');
  const q=p.map(r=>r.slice());
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!q[y][x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>q[y+b]?.[x+a]))p[y][x]=tinta;
  const grupos=new Map();
  for(let y=0;y<N;y++)for(let x=0;x<N;){const c=p[y][x];if(!c){x++;continue;}let z=x+1;while(z<N&&p[y][z]===c)z++;grupos.set(c,(grupos.get(c)||'')+`M${x} ${y}h${z-x}v1H${x}z`);x=z;}
  const d=catalogo[n-1],svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="192" height="192" shape-rendering="crispEdges"><title>${d.nombre}</title>`+[...grupos].map(([c,v])=>`<path fill="${c}" d="${v}"/>`).join('')+'</svg>\n';
  fs.writeFileSync(path.join(__dirname,'assets',d.ilustracion),svg);
}
function lote(desde,hasta,dibujos){
  for(let n=desde;n<=hasta;n++){if(typeof dibujos[n]!=='function')throw Error('Falta '+n);limpiar();dibujos[n]();guardar(n);}
}
module.exports={limpiar,punto,caja,elipse,pol,trazo,ojo,guardar,lote,tinta};

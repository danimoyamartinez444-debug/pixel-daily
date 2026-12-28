const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const datos = require('./data/catalogo.json');
assert.equal(datos.length, 151);
assert.equal(datos[0].nombre, 'Bulbasaur');
assert.equal(datos[150].nombre, 'Mew');
assert.equal(new Set(datos.map(p => p.nombre)).size, 151);
assert.equal(new Set(datos.map(p => p.ilustracion)).size, 151);
const tipos = new Set('Normal Lucha Volador Veneno Tierra Roca Bicho Fantasma Acero Fuego Agua Planta Eléctrico Psíquico Hielo Dragón Hada'.split(' '));
const huellas = new Set();
for (const [i, p] of datos.entries()) {
  assert.equal(p.numero, i + 1);
  assert.equal(p.conseguido, false);
  assert.ok(p.tipos.length >= 1 && p.tipos.length <= 2 && p.tipos.every(t => tipos.has(t)));
  const archivo = path.join(__dirname, 'assets', p.ilustracion);
  const svg = fs.readFileSync(archivo, 'utf8');
  assert.ok(svg.includes('viewBox="0 0 48 48"') && svg.includes('<path '));
  assert.ok(svg.includes('<title>' + p.nombre + '</title>'));
  const dibujo = svg.replace(/<title>.*?<\/title>/, '');
  huellas.add(crypto.createHash('sha256').update(dibujo).digest('hex'));
}
assert.equal(huellas.size, 151, 'Cada dibujo debe ser distinto');
assert.equal(fs.readdirSync(path.join(__dirname, 'assets')).filter(n => n.endsWith('.svg')).length, 151);
console.log('Correcto: 151 registros y 151 SVG distintos.');

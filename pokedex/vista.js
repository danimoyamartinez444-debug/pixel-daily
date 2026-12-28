// Estado de demostración en memoria. Recargar restaura los tres ejemplos.
const inicial = () => new Set([1, 4, 7]);
let conseguidos = inicial();
const el = id => document.getElementById(id);
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const numero = n => String(n).padStart(3, '0');
function crear(tag, clase, texto) {
  const nodo = document.createElement(tag);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}
function renderizar() {
  el('cuenta').textContent = conseguidos.size + ' / ' + POKEDEX.length;
  el('pendientes').textContent = POKEDEX.length - conseguidos.size;
  el('barra').value = conseguidos.size;
  const consulta = normalizar(el('buscar').value.trim().replace(/^#/, ''));
  const filtro = el('filtro').value, arte = el('arte').value;
  const visibles = POKEDEX.filter(p => {
    const obtenido = conseguidos.has(p.numero), dibujado = true;
    return (!consulta || (/^\d+$/.test(consulta) ? p.numero === Number(consulta) : normalizar(p.nombre).includes(consulta))) &&
      (filtro === 'todos' || obtenido === (filtro === 'si')) &&
      (arte === 'todos' || dibujado === (arte === 'si'));
  });
  const grid = el('grid');
  grid.replaceChildren();
  el('resultado').textContent = visibles.length + ' registros mostrados';
  for (const p of visibles) {
    const obtenido = conseguidos.has(p.numero);
    const card = crear('article', 'ficha' + (obtenido ? ' activa' : ''));
    if (p.numero <= POKEDEX.length) {
      const img = crear('img');
      img.src = 'assets/' + p.ilustracion;
      img.alt = 'Ilustración de ' + p.nombre;
      img.loading = 'lazy';
      card.append(img);
    } else {
      const placeholder = crear('div', 'sin-arte', '···');
      placeholder.setAttribute('aria-label', 'Ilustración en preparación');
      card.append(placeholder);
    }
    card.append(crear('span', 'numero', '#' + numero(p.numero)), crear('span', 'nombre', p.nombre),
      crear('span', 'tipo', p.tipos.join(' / ')), crear('span', 'estado', obtenido ? 'Conseguido' : 'Pendiente'));
    const boton = crear('button', '', obtenido ? 'Marcar pendiente' : 'Marcar conseguido');
    boton.type = 'button';
    boton.setAttribute('aria-label', boton.textContent + ' · ' + p.nombre);
    boton.addEventListener('click', () => {
      if (obtenido) conseguidos.delete(p.numero); else conseguidos.add(p.numero);
      renderizar();
      const nueva = el('grid').querySelector('[aria-label$=" · ' + p.nombre + '"]');
      if (nueva) nueva.focus();
    });
    card.append(boton);
    grid.append(card);
  }
}
for (const id of ['buscar', 'filtro', 'arte']) el(id).addEventListener(id === 'buscar' ? 'input' : 'change', renderizar);
el('reiniciar').addEventListener('click', () => { conseguidos = inicial(); renderizar(); });
renderizar();

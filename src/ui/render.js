import { PRIORIDAD } from '../models/Tarea.js';

const CLASE = { [PRIORIDAD.ALTA]: 'alta', [PRIORIDAD.MEDIA]: 'media', [PRIORIDAD.BAJA]: 'baja' };
const OPCIONES = [
  [PRIORIDAD.ALTA, 'Alta'],
  [PRIORIDAD.MEDIA, 'Media'],
  [PRIORIDAD.BAJA, 'Baja'],
];

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

const formatearFecha = (f) =>
  f ? f.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Sin fecha';

function estaVencida(t) {
  if (!t.fechaVencimiento) return false;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return t.fechaVencimiento < hoy;
}

export function renderLista(ul, tareas, { onCompletar, onPrioridad }) {
  ul.replaceChildren();
  if (tareas.length === 0) {
    ul.append(el('li', 'vacio', 'No hay tareas pendientes.'));
    return;
  }

  tareas.forEach((t, i) => {
    const li = el('li', `tarea ${CLASE[t.prioridad]}`);

    const titulo = el('div', 'titulo');
    titulo.append(el('span', 'id', `#${t.id}`), el('span', 'desc', t.descripcion));
    if (i === 0) titulo.append(el('span', 'chip', 'Siguiente'));

    const meta = el('div', 'meta', formatearFecha(t.fechaVencimiento));
    if (estaVencida(t)) {
      meta.classList.add('vencida');
      meta.textContent += ' · vencida';
    }

    const info = el('div', 'info');
    info.append(titulo, meta);

    const sel = el('select');
    sel.setAttribute('aria-label', `Prioridad de la tarea ${t.id}`);
    for (const [valor, etiqueta] of OPCIONES) {
      const o = el('option', null, etiqueta);
      o.value = String(valor);
      sel.append(o);
    }
    sel.value = String(t.prioridad);
    sel.addEventListener('change', () => onPrioridad(t.id, Number(sel.value)));

    const btn = el('button', 'secundario', 'Completar');
    btn.type = 'button';
    btn.addEventListener('click', () => onCompletar(t.id));

    li.append(info, sel, btn);
    ul.append(li);
  });
}

function dato(etiqueta, valor) {
  const d = el('div', 'dato');
  d.append(el('span', 'valor', String(valor)), el('span', 'etiqueta', etiqueta));
  return d;
}

export function renderEstadisticas(contenedor, gestor) {
  const r = gestor.indice.rotaciones;
  contenedor.replaceChildren(
    dato('Tareas', gestor.size),
    dato('Altura del AVL', gestor.indice.altura),
    dato('Rotaciones', `LL ${r.LL} · RR ${r.RR} · LR ${r.LR} · RL ${r.RL}`),
  );
}

export function renderBusqueda(contenedor, tarea, id, ms) {
  contenedor.replaceChildren();
  if (!tarea) {
    contenedor.append(el('p', 'no-encontrada', `No existe una tarea con ID ${id}.`));
    return;
  }
  const info = el('div', 'encontrada');
  info.append(
    el('strong', null, `#${tarea.id} · ${tarea.descripcion}`),
    el('div', 'meta', `Prioridad ${CLASE[tarea.prioridad]} · ${formatearFecha(tarea.fechaVencimiento)}`),
    el('div', 'meta', `Encontrada en ${ms.toFixed(3)} ms`),
  );
  contenedor.append(info);
}

export function mostrarMensaje(contenedor, texto, esError = false) {
  contenedor.textContent = texto;
  contenedor.className = esError ? 'mensaje error' : 'mensaje';
}

export function renderPruebas(contenedor, resultados) {
  contenedor.replaceChildren();
  for (const r of resultados) {
    const caja = el('div', `prueba ${r.exito ? 'ok' : 'fallo'}`);
    caja.append(el('h3', null, `${r.exito ? '✓' : '✗'} ${r.titulo}`));
    const ul = el('ul');
    r.pasos.forEach((p) => ul.append(el('li', null, p)));
    caja.append(ul);
    contenedor.append(caja);
  }
}
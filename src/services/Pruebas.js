import { MaxHeap, tieneMasPrioridad } from '../structures/MaxHeap.js';
import { AVLTree } from '../structures/AVLTree.js';
import { Tarea, PRIORIDAD } from '../models/Tarea.js';

const ETIQUETA = { [PRIORIDAD.ALTA]: 'Alta', [PRIORIDAD.MEDIA]: 'Media', [PRIORIDAD.BAJA]: 'Baja' };
const tarea = (id, prioridad) => new Tarea({ id, descripcion: `Tarea ${id}`, prioridad });
const fmt = (t) => `#${t.id} (${ETIQUETA[t.prioridad]})`;
const si = (b) => (b ? 'sí' : 'no');

// Prueba de inserción: varias prioridades mezcladas, verificar el orden de extracción
export function pruebaInsercion() {
  const prioridades = [1, 3, 2, 3, 1, 2, 3, 1, 2, 3];
  const heap = new MaxHeap();
  const insertadas = prioridades.map((p, i) => tarea(i + 1, p));
  insertadas.forEach((t) => heap.insert(t));

  const extraidas = [];
  while (!heap.isEmpty()) extraidas.push(heap.extractMax());

  let ordenado = true;
  for (let i = 1; i < extraidas.length; i++) {
    if (tieneMasPrioridad(extraidas[i], extraidas[i - 1])) ordenado = false;
  }
  const completo = extraidas.length === insertadas.length;

  return {
    titulo: 'Prueba de inserción',
    exito: ordenado && completo,
    pasos: [
      `Orden de inserción: ${insertadas.map(fmt).join(', ')}`,
      `Orden de extracción: ${extraidas.map(fmt).join(', ')}`,
      `Se extrajeron las ${insertadas.length} tareas: ${si(completo)}`,
      `Salieron de mayor a menor prioridad: ${si(ordenado)}`,
    ],
  };
}

// Prueba de eliminación: extraer elementos y verificar que el heap se mantiene
export function pruebaEliminacion() {
  const heap = new MaxHeap();
  for (let i = 1; i <= 15; i++) heap.insert(tarea(i, 1 + ((i * 7) % 3)));

  const pasos = [`Heap inicial con ${heap.size} tareas, válido: ${si(heap.isValid())}`];
  let exito = heap.isValid();

  const quitada = heap.remove(8); // eliminación de un elemento intermedio por ID
  pasos.push(`Eliminada por ID ${fmt(quitada)} → quedan ${heap.size}, heap válido: ${si(heap.isValid())}`);
  exito = exito && heap.isValid() && !heap.has(8);

  let anterior = null;
  while (!heap.isEmpty()) {
    const t = heap.extractMax();
    const valido = heap.isValid();
    const ordenOk = !anterior || !tieneMasPrioridad(t, anterior);
    pasos.push(`Extraída ${fmt(t)} → quedan ${heap.size}, heap válido: ${si(valido)}`);
    exito = exito && valido && ordenOk;
    anterior = t;
  }
  return { titulo: 'Prueba de eliminación', exito, pasos };
}

// Prueba de indexación: búsquedas aleatorias en el AVL y tiempos
export function pruebaIndexacion(n = 50_000, consultas = 1_000) {
  const arbol = new AVLTree();
  const lista = [];
  for (let i = 1; i <= n; i++) {
    arbol.insert(i, { id: i });
    lista.push(i);
  }
  const ids = Array.from({ length: consultas }, () => 1 + Math.floor(Math.random() * n));

  let inicio = performance.now();
  let hallados = 0;
  for (const id of ids) if (arbol.search(id)?.id === id) hallados++;
  const msAVL = performance.now() - inicio;

  inicio = performance.now();
  for (const id of ids) lista.indexOf(id);
  const msLineal = performance.now() - inicio;

  const cota = 1.44 * Math.log2(n + 2);
  const exito = hallados === consultas && arbol.altura <= cota;

  return {
    titulo: 'Prueba de indexación',
    exito,
    pasos: [
      `AVL con ${n.toLocaleString('es-CO')} tareas, altura ${arbol.altura} (cota teórica ${cota.toFixed(1)})`,
      `${consultas} búsquedas aleatorias, encontradas: ${hallados}/${consultas}`,
      `Tiempo con AVL: ${msAVL.toFixed(2)} ms`,
      `Tiempo con búsqueda lineal en arreglo: ${msLineal.toFixed(2)} ms (referencia)`,
    ],
  };
}

function probarSecuencia(nombre, secuencia, pasos, esperado = null) {
  const arbol = new AVLTree();
  let valido = true;
  for (const id of secuencia) {
    arbol.insert(id, { id });
    valido = valido && arbol.isValid();
  }
  const r = arbol.rotaciones;
  const minima = Math.ceil(Math.log2(secuencia.length + 1));
  pasos.push(
    `${nombre} [${secuencia.join(', ')}] → raíz ${arbol.raiz.clave}, altura ${arbol.altura} ` +
      `(mínima posible ${minima}), rotaciones LL ${r.LL} · RR ${r.RR} · LR ${r.LR} · RL ${r.RL}, ` +
      `válido tras cada inserción: ${si(valido)}`,
  );
  const formaOk = !esperado || (arbol.raiz.clave === esperado.raiz && arbol.altura === esperado.altura);
  return valido && formaOk;
}

// Prueba de equilibrio: secuencias desbalanceadas que el AVL debe reestructurar
export function pruebaEquilibrio() {
  const pasos = [];
  const ok = [
    probarSecuencia('Ascendente', [1, 2, 3, 4, 5, 6, 7], pasos, { raiz: 4, altura: 3 }),
    probarSecuencia('Descendente', [7, 6, 5, 4, 3, 2, 1], pasos, { raiz: 4, altura: 3 }),
    probarSecuencia('Zigzag', [50, 10, 40, 20, 30, 25, 35], pasos),
  ];
  return { titulo: 'Prueba de equilibrio', exito: ok.every(Boolean), pasos };
}
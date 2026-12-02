import { Tarea } from '../models/Tarea.js';
import { MaxHeap, tieneMasPrioridad } from '../structures/MaxHeap.js';
import { AVLTree } from '../structures/AVLTree.js';

export class GestorTareas {
  #heap = new MaxHeap();
  #indice = new AVLTree();
  #siguienteId;

  // idInicial permite reproducir el ejemplo del enunciado (101, 102, 103)
  constructor({ idInicial = 1 } = {}) {
    this.#siguienteId = idInicial;
  }

  get size() { return this.#indice.size; }
  get heap() { return this.#heap; }     // solo lectura: para visualizar
  get indice() { return this.#indice; } // solo lectura: para visualizar

  // Agrega la tarea al AVL y al heap, con ID autogenerado
  agregar({ descripcion, prioridad, fechaVencimiento = null }) {
    const tarea = new Tarea({ id: this.#siguienteId, descripcion, prioridad, fechaVencimiento });
    this.#indice.insert(tarea.id, tarea);
    this.#heap.insert(tarea);
    this.#siguienteId++;
    return tarea;
  }

  // Búsqueda por ID en el AVL: O(log n)
  buscar(id) {
    return this.#indice.search(id);
  }

  // Consulta la más urgente sin sacarla
  obtenerMasPrioritaria() {
    return this.#heap.peek();
  }

  // Extrae la más urgente del heap y la quita del índice AVL
  completarMasPrioritaria() {
    const tarea = this.#heap.extractMax();
    if (!tarea) return null;
    this.#indice.delete(tarea.id);
    return tarea;
  }

  // Completa una tarea cualquiera por ID (heap + AVL)
  completar(id) {
    const tarea = this.#heap.remove(id);
    if (!tarea) return null;
    this.#indice.delete(id);
    return tarea;
  }

  // Cambia descripción, prioridad y/o fecha. El ID no cambia.
  actualizar(id, cambios) {
    const actual = this.#indice.search(id);
    if (!actual) return null;
    const nueva = new Tarea({ ...actual, ...cambios, id }); // valida antes de modificar
    this.#heap.update(nueva);
    this.#indice.delete(id);
    this.#indice.insert(id, nueva);
    return nueva;
  }

  // Todas las tareas ordenadas por ID (recorrido en orden del AVL)
  listar() {
    return this.#indice.enOrden();
  }

  // Todas las tareas en el orden en que serían atendidas
  listarPorPrioridad() {
    return this.#heap
      .toArray()
      .sort((a, b) => (tieneMasPrioridad(a, b) ? -1 : 1));
  }

  // Ambas estructuras válidas y con exactamente las mismas tareas
  isConsistent() {
    if (!this.#heap.isValid() || !this.#indice.isValid()) return false;
    if (this.#heap.size !== this.#indice.size) return false;
    return this.#heap.toArray().every((t) => this.#indice.search(t.id) === t);
  }
}
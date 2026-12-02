function tiempo(t) {
  return t.fechaVencimiento ? t.fechaVencimiento.getTime() : Infinity;
}

// true si `a` debe salir antes que `b`
export function tieneMasPrioridad(a, b) {
  if (a.prioridad !== b.prioridad) return a.prioridad > b.prioridad;
  const ta = tiempo(a);
  const tb = tiempo(b);
  if (ta !== tb) return ta < tb;
  return a.id < b.id;
}

export class MaxHeap {
  #items = [];
  #pos = new Map(); // id -> índice en #items

  get size() { return this.#items.length; }
  isEmpty() { return this.#items.length === 0; }
  has(id) { return this.#pos.has(id); }
  peek() { return this.#items[0] ?? null; }
  toArray() { return [...this.#items]; } // útil para dibujar el heap

  insert(tarea) {
    if (this.#pos.has(tarea.id)) throw new Error(`ID duplicado: ${tarea.id}`);
    this.#items.push(tarea);
    this.#pos.set(tarea.id, this.#items.length - 1);
    this.#subir(this.#items.length - 1);
  }

  extractMax() {
    if (this.isEmpty()) return null;
    return this.#quitarEn(0);
  }

  remove(id) {
    const i = this.#pos.get(id);
    return i === undefined ? null : this.#quitarEn(i);
  }

  // Reemplaza la tarea con el mismo id (p. ej. cambió la prioridad) y la reubica
  update(tarea) {
    const i = this.#pos.get(tarea.id);
    if (i === undefined) return false;
    this.#items[i] = tarea;
    this.#bajar(this.#subir(i));
    return true;
  }

  // Verifica las invariantes (para pruebas y depuración)
  isValid() {
    for (let i = 0; i < this.#items.length; i++) {
      if (this.#pos.get(this.#items[i].id) !== i) return false;
      if (i > 0) {
        const padre = (i - 1) >> 1;
        if (tieneMasPrioridad(this.#items[i], this.#items[padre])) return false;
      }
    }
    return this.#pos.size === this.#items.length;
  }

  #quitarEn(i) {
    const ultimo = this.#items.length - 1;
    this.#intercambiar(i, ultimo);
    const quitada = this.#items.pop();
    this.#pos.delete(quitada.id);
    if (i < ultimo) this.#bajar(this.#subir(i));
    return quitada;
  }

  #subir(i) {
    while (i > 0) {
      const padre = (i - 1) >> 1;
      if (!tieneMasPrioridad(this.#items[i], this.#items[padre])) break;
      this.#intercambiar(i, padre);
      i = padre;
    }
    return i;
  }

  #bajar(i) {
    const n = this.#items.length;
    while (true) {
      const izq = 2 * i + 1;
      const der = 2 * i + 2;
      let mayor = i;
      if (izq < n && tieneMasPrioridad(this.#items[izq], this.#items[mayor])) mayor = izq;
      if (der < n && tieneMasPrioridad(this.#items[der], this.#items[mayor])) mayor = der;
      if (mayor === i) break;
      this.#intercambiar(i, mayor);
      i = mayor;
    }
    return i;
  }

  #intercambiar(i, j) {
    if (i === j) return;
    [this.#items[i], this.#items[j]] = [this.#items[j], this.#items[i]];
    this.#pos.set(this.#items[i].id, i);
    this.#pos.set(this.#items[j].id, j);
  }
}
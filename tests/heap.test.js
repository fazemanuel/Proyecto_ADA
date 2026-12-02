import { describe, it, expect } from 'vitest';
import { MaxHeap, tieneMasPrioridad } from '../src/structures/MaxHeap.js';
import { Tarea, PRIORIDAD } from '../src/models/Tarea.js';

const t = (id, prioridad, fecha = null) =>
  new Tarea({ id, descripcion: `Tarea ${id}`, prioridad, fechaVencimiento: fecha });

describe('MaxHeap', () => {
  it('extrae en orden de prioridad (ejemplo del enunciado)', () => {
    const h = new MaxHeap();
    h.insert(t(103, PRIORIDAD.BAJA));
    h.insert(t(101, PRIORIDAD.ALTA));
    h.insert(t(102, PRIORIDAD.MEDIA));
    expect(h.extractMax().id).toBe(101);
    expect(h.extractMax().id).toBe(102);
    expect(h.extractMax().id).toBe(103);
    expect(h.extractMax()).toBeNull();
  });

  it('desempata por fecha de vencimiento y luego por id', () => {
    const h = new MaxHeap();
    h.insert(t(1, PRIORIDAD.ALTA, '2026-12-20'));
    h.insert(t(2, PRIORIDAD.ALTA, '2026-12-10'));
    h.insert(t(3, PRIORIDAD.ALTA, '2026-12-10'));
    expect([h.extractMax().id, h.extractMax().id, h.extractMax().id]).toEqual([2, 3, 1]);
  });

  it('rechaza IDs duplicados', () => {
    const h = new MaxHeap();
    h.insert(t(1, PRIORIDAD.BAJA));
    expect(() => h.insert(t(1, PRIORIDAD.ALTA))).toThrow();
  });

  it('elimina por id (no solo la raíz) y mantiene el heap válido', () => {
    const h = new MaxHeap();
    for (let i = 1; i <= 20; i++) h.insert(t(i, 1 + (i % 3)));
    expect(h.remove(7).id).toBe(7);
    expect(h.has(7)).toBe(false);
    expect(h.remove(999)).toBeNull();
    expect(h.isValid()).toBe(true);
    expect(h.size).toBe(19);
  });

  it('actualiza la prioridad y reubica la tarea', () => {
    const h = new MaxHeap();
    h.insert(t(1, PRIORIDAD.BAJA));
    h.insert(t(2, PRIORIDAD.MEDIA));
    h.update(t(1, PRIORIDAD.ALTA));
    expect(h.peek().id).toBe(1);
    expect(h.isValid()).toBe(true);
  });

  it('prueba aleatoria: mantiene invariantes y extrae ordenado', () => {
    const h = new MaxHeap();
    for (let i = 1; i <= 500; i++) {
      const dias = Math.floor(Math.random() * 60);
      const fecha = new Date(2026, 11, 1 + dias);
      h.insert(t(i, 1 + Math.floor(Math.random() * 3), fecha));
      expect(h.isValid()).toBe(true);
    }
    for (let k = 0; k < 100; k++) {
      h.remove(1 + Math.floor(Math.random() * 500));
      expect(h.isValid()).toBe(true);
    }
    let anterior = h.extractMax();
    while (!h.isEmpty()) {
      const actual = h.extractMax();
      expect(tieneMasPrioridad(actual, anterior)).toBe(false);
      anterior = actual;
    }
  });
});
import { describe, it, expect } from 'vitest';
import { AVLTree } from '../src/structures/AVLTree.js';

const crear = (...claves) => {
  const a = new AVLTree();
  claves.forEach((c) => a.insert(c, { id: c }));
  return a;
};

describe('AVLTree - operaciones básicas', () => {
  it('inserta y busca por id', () => {
    const a = crear(101, 102, 103);
    expect(a.search(102)).toEqual({ id: 102 });
    expect(a.search(999)).toBeNull();
    expect(a.size).toBe(3);
  });

  it('rechaza claves duplicadas', () => {
    const a = crear(1);
    expect(() => a.insert(1, {})).toThrow();
  });

  it('recorrido en orden devuelve las claves ordenadas', () => {
    const a = crear(50, 20, 80, 10, 30);
    expect(a.enOrden().map((v) => v.id)).toEqual([10, 20, 30, 50, 80]);
  });
});

describe('AVLTree - prueba de equilibrio (las 4 rotaciones)', () => {
  it('LL: 30, 20, 10', () => {
    const a = crear(30, 20, 10);
    expect(a.raiz.clave).toBe(20);
    expect(a.rotaciones.LL).toBe(1);
    expect(a.isValid()).toBe(true);
  });

  it('RR: 10, 20, 30', () => {
    const a = crear(10, 20, 30);
    expect(a.raiz.clave).toBe(20);
    expect(a.rotaciones.RR).toBe(1);
    expect(a.isValid()).toBe(true);
  });

  it('LR: 30, 10, 20', () => {
    const a = crear(30, 10, 20);
    expect(a.raiz.clave).toBe(20);
    expect(a.rotaciones.LR).toBe(1);
    expect(a.isValid()).toBe(true);
  });

  it('RL: 10, 30, 20', () => {
    const a = crear(10, 30, 20);
    expect(a.raiz.clave).toBe(20);
    expect(a.rotaciones.RL).toBe(1);
    expect(a.isValid()).toBe(true);
  });

  it('secuencia ascendente 1..1023 queda perfectamente balanceada', () => {
    const a = new AVLTree();
    for (let i = 1; i <= 1023; i++) a.insert(i, { id: i });
    expect(a.altura).toBe(10); // 2^10 - 1 = 1023 nodos
    expect(a.isValid()).toBe(true);
    expect(a.rotaciones.RR).toBeGreaterThan(0);
  });
});

describe('AVLTree - eliminación', () => {
  it('elimina hoja, nodo con un hijo y nodo con dos hijos', () => {
    const a = crear(50, 30, 70, 20, 40, 60, 80, 35);
    expect(a.delete(20).id).toBe(20); // hoja
    expect(a.isValid()).toBe(true);
    expect(a.delete(40).id).toBe(40); // un hijo (35)
    expect(a.isValid()).toBe(true);
    expect(a.delete(50).id).toBe(50); // dos hijos (raíz)
    expect(a.isValid()).toBe(true);
    expect(a.search(50)).toBeNull();
    expect(a.size).toBe(5);
  });

  it('devuelve null si la clave no existe', () => {
    const a = crear(1, 2, 3);
    expect(a.delete(99)).toBeNull();
    expect(a.size).toBe(3);
  });

  it('la eliminación puede disparar rotaciones', () => {
    const a = crear(20, 10, 30, 5);
    a.delete(30); // desbalancea a la izquierda
    expect(a.isValid()).toBe(true);
    expect(a.rotaciones.LL).toBeGreaterThan(0);
  });

  it('prueba aleatoria: inserciones y eliminaciones mantienen el AVL válido', () => {
    const a = new AVLTree();
    const presentes = new Set();
    for (let i = 0; i < 1500; i++) {
      const id = Math.floor(Math.random() * 400);
      if (presentes.has(id)) {
        expect(a.delete(id)).not.toBeNull();
        presentes.delete(id);
      } else {
        a.insert(id, { id });
        presentes.add(id);
      }
      expect(a.isValid()).toBe(true);
      expect(a.size).toBe(presentes.size);
    }
  });
});

describe('AVLTree - indexación eficiente', () => {
  it('con 50 000 nodos la altura es O(log n) y las búsquedas son rápidas', () => {
    const n = 50_000;
    const a = new AVLTree();
    for (let i = 1; i <= n; i++) a.insert(i, { id: i });

    // Cota teórica de altura AVL: 1.44 * log2(n + 2)
    expect(a.altura).toBeLessThanOrEqual(1.44 * Math.log2(n + 2));

    const inicio = performance.now();
    for (let k = 0; k < 10_000; k++) {
      const id = 1 + Math.floor(Math.random() * n);
      expect(a.search(id).id).toBe(id);
    }
    const ms = performance.now() - inicio;
    console.log(`10 000 búsquedas en ${ms.toFixed(2)} ms (altura ${a.altura})`);
    expect(ms).toBeLessThan(1000); // cota muy holgada para no depender de la máquina
  });
});
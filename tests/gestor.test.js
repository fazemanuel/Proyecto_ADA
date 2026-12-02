import { describe, it, expect } from 'vitest';
import { GestorTareas } from '../src/services/GestorTareas.js';
import { PRIORIDAD } from '../src/models/Tarea.js';

const nuevo = (desc, prioridad, fecha = null) => ({
  descripcion: desc,
  prioridad,
  fechaVencimiento: fecha,
});

// Reproduce el ejemplo del enunciado
const conEjemplo = () => {
  const g = new GestorTareas({ idInicial: 101 });
  g.agregar(nuevo('Estudiar para el examen', PRIORIDAD.ALTA));
  g.agregar(nuevo('Comprar útiles escolares', PRIORIDAD.MEDIA));
  g.agregar(nuevo('Revisar correos electrónicos', PRIORIDAD.BAJA));
  return g;
};

describe('GestorTareas', () => {
  it('autogenera IDs consecutivos y guarda en ambas estructuras', () => {
    const g = conEjemplo();
    expect(g.size).toBe(3);
    expect(g.listar().map((t) => t.id)).toEqual([101, 102, 103]);
    expect(g.heap.size).toBe(3);
    expect(g.isConsistent()).toBe(true);
  });

  it('la tarea más prioritaria es "Estudiar para el examen"', () => {
    const g = conEjemplo();
    expect(g.obtenerMasPrioritaria().id).toBe(101);
    expect(g.size).toBe(3); // consultar no elimina
  });

  it('busca por ID en el AVL', () => {
    const g = conEjemplo();
    expect(g.buscar(102).descripcion).toBe('Comprar útiles escolares');
    expect(g.buscar(999)).toBeNull();
  });

  it('completar la más prioritaria la quita del heap y del AVL', () => {
    const g = conEjemplo();
    const hecha = g.completarMasPrioritaria();
    expect(hecha.id).toBe(101);
    expect(g.buscar(101)).toBeNull();
    expect(g.size).toBe(2);
    expect(g.obtenerMasPrioritaria().id).toBe(102);
    expect(g.isConsistent()).toBe(true);
  });

  it('completar sobre un gestor vacío devuelve null', () => {
    const g = new GestorTareas();
    expect(g.completarMasPrioritaria()).toBeNull();
    expect(g.completar(1)).toBeNull();
  });

  it('completa una tarea cualquiera por ID', () => {
    const g = conEjemplo();
    expect(g.completar(102).id).toBe(102);
    expect(g.buscar(102)).toBeNull();
    expect(g.listarPorPrioridad().map((t) => t.id)).toEqual([101, 103]);
    expect(g.isConsistent()).toBe(true);
  });

  it('actualizar la prioridad reordena el heap y refresca el AVL', () => {
    const g = conEjemplo();
    g.actualizar(103, { prioridad: PRIORIDAD.ALTA, fechaVencimiento: '2026-12-05' });
    expect(g.obtenerMasPrioritaria().id).toBe(103); // alta y con fecha antes que 101 (sin fecha)
    expect(g.buscar(103).prioridad).toBe(PRIORIDAD.ALTA);
    expect(g.isConsistent()).toBe(true);
  });

  it('actualizar un ID inexistente devuelve null', () => {
    const g = conEjemplo();
    expect(g.actualizar(999, { prioridad: PRIORIDAD.BAJA })).toBeNull();
  });

  it('una actualización inválida lanza error y no cambia el estado', () => {
    const g = conEjemplo();
    expect(() => g.actualizar(101, { prioridad: 9 })).toThrow();
    expect(g.buscar(101).prioridad).toBe(PRIORIDAD.ALTA);
    expect(g.isConsistent()).toBe(true);
  });

  it('rechaza datos inválidos al agregar sin consumir el ID', () => {
    const g = new GestorTareas();
    expect(() => g.agregar(nuevo('', PRIORIDAD.ALTA))).toThrow();
    expect(g.agregar(nuevo('Primera', PRIORIDAD.ALTA)).id).toBe(1);
  });

  it('listarPorPrioridad coincide con el orden de extracción', () => {
    const g = new GestorTareas();
    for (let i = 0; i < 50; i++) {
      g.agregar(nuevo(`T${i}`, 1 + (i % 3), new Date(2026, 11, 1 + (i % 17))));
    }
    const esperado = g.listarPorPrioridad().map((t) => t.id);
    const real = [];
    while (g.size > 0) real.push(g.completarMasPrioritaria().id);
    expect(real).toEqual(esperado);
  });

  it('prueba aleatoria: ambas estructuras siempre sincronizadas', () => {
    const g = new GestorTareas();
    for (let i = 0; i < 600; i++) {
      const op = Math.random();
      if (op < 0.5) {
        g.agregar(nuevo(`T${i}`, 1 + Math.floor(Math.random() * 3),
          new Date(2026, 11, 1 + Math.floor(Math.random() * 30))));
      } else if (op < 0.7) {
        g.completarMasPrioritaria();
      } else if (op < 0.85) {
        g.completar(1 + Math.floor(Math.random() * 300));
      } else {
        g.actualizar(1 + Math.floor(Math.random() * 300),
          { prioridad: 1 + Math.floor(Math.random() * 3) });
      }
      expect(g.isConsistent()).toBe(true);
    }
  });
});
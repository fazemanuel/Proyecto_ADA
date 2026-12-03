import { describe, it, expect } from 'vitest';
import {
  pruebaInsercion, pruebaEliminacion, pruebaIndexacion, pruebaEquilibrio,
} from '../src/services/Pruebas.js';

describe('Panel de pruebas del enunciado', () => {
  it.each([
    ['inserción', pruebaInsercion],
    ['eliminación', pruebaEliminacion],
    ['indexación', pruebaIndexacion],
    ['equilibrio', pruebaEquilibrio],
  ])('la prueba de %s termina con éxito', (_, prueba) => {
    const r = prueba();
    expect(r.exito).toBe(true);
    expect(r.pasos.length).toBeGreaterThan(0);
  });
});
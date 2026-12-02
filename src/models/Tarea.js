export const PRIORIDAD = Object.freeze({ BAJA: 1, MEDIA: 2, ALTA: 3 });

export class Tarea {
  constructor({ id, descripcion, prioridad, fechaVencimiento = null }) {
    if (!descripcion || !descripcion.trim()) {
      throw new Error('La descripción es obligatoria');
    }
    if (!Object.values(PRIORIDAD).includes(prioridad)) {
      throw new Error('Prioridad inválida');
    }
    this.id = id;
    this.descripcion = descripcion.trim();
    this.prioridad = prioridad;
    this.fechaVencimiento = fechaVencimiento ? new Date(fechaVencimiento) : null;
  }
}
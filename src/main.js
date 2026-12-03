import './style.css';
import { GestorTareas } from './services/GestorTareas.js';
import { PRIORIDAD } from './models/Tarea.js';
import { renderLista, renderEstadisticas, renderBusqueda, renderPruebas, mostrarMensaje } from './ui/render.js';
import { pruebaInsercion, pruebaEliminacion, pruebaIndexacion, pruebaEquilibrio } from './services/Pruebas.js';

const gestor = new GestorTareas();
const $ = (id) => document.getElementById(id);

// <input type="date"> entrega "AAAA-MM-DD"; new Date("AAAA-MM-DD") lo toma como UTC
// y en Colombia mostraría un día antes. Se construye la fecha en hora local.
function fechaLocal(valor) {
  if (!valor) return null;
  const [anio, mes, dia] = valor.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

function refrescar() {
  renderLista($('lista'), gestor.listarPorPrioridad(), {
    onCompletar: (id) =>
      ejecutar(() => {
        const t = gestor.completar(id);
        return t ? `Completada: ${t.descripcion}` : 'Esa tarea ya no existe.';
      }),
    onPrioridad: (id, prioridad) =>
      ejecutar(() => {
        const t = gestor.actualizar(id, { prioridad });
        return t ? `Prioridad actualizada: ${t.descripcion}` : 'Esa tarea ya no existe.';
      }),
  });
  renderEstadisticas($('estadisticas'), gestor);
}

// La acción devuelve el mensaje a mostrar; si lanza un error, se muestra como error.
function ejecutar(accion) {
  try {
    mostrarMensaje($('mensaje'), accion() ?? '');
  } catch (e) {
    mostrarMensaje($('mensaje'), e.message, true);
  }
  refrescar();
}

$('form-tarea').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  ejecutar(() => {
    const t = gestor.agregar({
      descripcion: f.descripcion.value,
      prioridad: Number(f.prioridad.value),
      fechaVencimiento: fechaLocal(f.fecha.value),
    });
    f.reset();
    f.descripcion.focus();
    return `Agregada #${t.id}: ${t.descripcion}`;
  });
});

$('btn-urgente').addEventListener('click', () =>
  ejecutar(() => {
    const t = gestor.completarMasPrioritaria();
    return t
      ? `Completada la más urgente (#${t.id}): ${t.descripcion}`
      : 'No hay tareas pendientes.';
  }),
);

$('form-buscar').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = Number($('buscar-id').value);
  const inicio = performance.now();
  const tarea = gestor.buscar(id);
  const ms = performance.now() - inicio;
  renderBusqueda($('resultado-busqueda'), tarea, id, ms);
});

$('btn-ejemplo').addEventListener('click', () =>
  ejecutar(() => {
    gestor.agregar({ descripcion: 'Estudiar para el examen', prioridad: PRIORIDAD.ALTA });
    gestor.agregar({ descripcion: 'Comprar útiles escolares', prioridad: PRIORIDAD.MEDIA });
    gestor.agregar({ descripcion: 'Revisar correos electrónicos', prioridad: PRIORIDAD.BAJA });
    return 'Ejemplo del enunciado cargado.';
  }),
);

const PRUEBAS = {
  insercion: pruebaInsercion,
  eliminacion: pruebaEliminacion,
  indexacion: pruebaIndexacion,
  equilibrio: pruebaEquilibrio,
};

document.querySelectorAll('[data-prueba]').forEach((boton) => {
  boton.addEventListener('click', () => {
    const clave = boton.dataset.prueba;
    const resultados =
      clave === 'todas' ? Object.values(PRUEBAS).map((f) => f()) : [PRUEBAS[clave]()];
    renderPruebas($('salida-pruebas'), resultados);
  });
});

refrescar();
# Gestor de tareas: colas de prioridad con montículo y árbol AVL

Aplicación web que gestiona tareas pendientes combinando dos estructuras de datos implementadas desde cero:

- **Max-heap (montículo binario)**: cola de prioridad que entrega siempre la tarea más urgente.
- **Árbol AVL**: índice de las tareas por identificador único, con búsqueda, inserción y eliminación en O(log n) y reequilibrio automático.

Cada tarea tiene un ID único (autogenerado), una descripción, una prioridad (baja, media, alta) y una fecha de vencimiento opcional.

## Tecnologías

- JavaScript (módulos ES), sin frameworks
- [Vite](https://vite.dev/) como servidor de desarrollo y empaquetador
- [Vitest](https://vitest.dev/) para las pruebas unitarias

## Cómo ejecutarlo (Windows)

**Lo único que hay que instalar es [Node.js](https://nodejs.org/)** (versión LTS, con el instalador de Windows y las opciones por defecto). No se necesita base de datos, servidor ni ninguna otra herramienta: `npm` viene incluido con Node.js.

### 1. Comprobar que Node.js está instalado

Abrir **PowerShell** (menú Inicio, escribir "PowerShell") y ejecutar:

```powershell
node -v
npm -v
```

Si ambos muestran un número de versión, está listo. Si dice que el comando no se reconoce, cerrar PowerShell y abrir una ventana nueva (o reiniciar el equipo) después de instalar Node.js.

### 2. Obtener el proyecto

**Opción A, con Git:**

```powershell
git clone https://github.com/fazemanuel/Proyecto_ADA.git
cd Proyecto_ADA
```

**Opción B, sin Git:** en la página del repositorio en GitHub pulsar el botón verde **Code → Download ZIP**, extraer el archivo, y abrir PowerShell dentro de la carpeta extraída (en el Explorador de archivos: clic derecho dentro de la carpeta → "Abrir en Terminal").

### 3. Instalar las dependencias (solo la primera vez)

```powershell
npm install
```

Requiere conexión a internet. Tarda unos segundos y crea la carpeta `node_modules`.

### 4. Ejecutar la aplicación

```powershell
npm run dev
```

La terminal mostrará una línea `Local: http://localhost:5173/`. Abrir esa dirección en el navegador (Ctrl + clic sobre el enlace). Para detener el servidor, pulsar `Ctrl + C` en la terminal.

### 5. Ejecutar las pruebas

En otra ventana de PowerShell dentro de la misma carpeta (o después de detener el servidor):

```powershell
npm test
```

Resultado esperado: 4 archivos de prueba y **35 pruebas, todas en verde**. Los mismos casos del enunciado se pueden ejecutar también desde la aplicación, en el panel **Pruebas del enunciado**.

### Comandos disponibles

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Abre la aplicación en `http://localhost:5173` |
| `npm test` | Ejecuta todas las pruebas una vez |
| `npm run test:watch` | Pruebas en modo observación (se repiten al guardar) |
| `npm run build` | Genera la versión de producción en `dist/` |

### Problemas frecuentes

- **"la ejecución de scripts está deshabilitada en este sistema"** al usar `npm` en PowerShell: ejecutar `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y volver a intentar, o usar el **Símbolo del sistema (cmd)** en lugar de PowerShell.
- **El puerto 5173 está ocupado:** Vite elige el siguiente puerto libre y muestra la dirección correcta en la terminal.
- **"Found another Vite dev process for this project":** ya hay un servidor corriendo para este proyecto en otra terminal; usar ese o cerrarlo con `Ctrl + C`.
- **`npm install` falla:** revisar la conexión a internet o el proxy de la red.

## Funcionalidades

| Operación | Estructuras que intervienen | Complejidad |
|---|---|---|
| Agregar tarea (ID autogenerado) | Se inserta en el heap y en el AVL | O(log n) |
| Obtener la tarea más prioritaria | Se consulta la raíz del heap | O(1) |
| Completar la tarea más prioritaria | Se extrae del heap y se elimina del AVL | O(log n) |
| Completar una tarea por ID | Se elimina del heap (por posición) y del AVL | O(log n) |
| Buscar tarea por ID | Búsqueda en el AVL | O(log n) |
| Cambiar la prioridad de una tarea | Se reubica en el heap y se actualiza el AVL | O(log n) |
| Listar por ID | Recorrido en orden del AVL | O(n) |
| Listar por prioridad | Copia del heap ordenada | O(n log n) |

La interfaz permite agregar tareas, ver la lista ordenada por prioridad (la primera aparece marcada como *Siguiente*), cambiar la prioridad, completar tareas, buscar por ID y completar la más urgente. También muestra la altura del AVL y cuántas rotaciones de cada tipo (LL, RR, LR, RL) se han hecho.

El botón **Cargar ejemplo del enunciado** agrega las tres tareas del ejemplo (estudiar, comprar útiles, revisar correos). Con IDs autogenerados reciben los números 1, 2 y 3; en las pruebas automáticas se reproduce con los IDs 101, 102 y 103.

## Decisiones de diseño

- **Max-heap**: la prioridad numérica es baja = 1, media = 2, alta = 3, y la raíz es la de mayor valor.
- **Criterio de desempate** en el heap: a igual prioridad sale primero la tarea con fecha de vencimiento más cercana (las que no tienen fecha van al final) y, si aún empatan, la de menor ID. Así el orden de salida es determinista.
- **Mapa de posiciones en el heap** (`id → índice en el arreglo`): permite eliminar o actualizar cualquier tarea por ID en O(log n). Sin él, eliminar una tarea intermedia costaría O(n).
- **IDs autogenerados** con un contador incremental. Los IDs consecutivos son la peor entrada posible para un árbol de búsqueda sin balancear, lo que hace que el AVL se ejercite con rotaciones constantemente.
- **Separación de capas**: `structures/` y `services/` no dependen del DOM, por eso se prueban sin navegador. La interfaz solo habla con `GestorTareas`, que mantiene sincronizados el heap y el AVL y valida los datos antes de modificar nada.
- **Eliminación en el AVL**: nodo con dos hijos se reemplaza por su sucesor en orden y luego se reequilibra el camino de vuelta.

## Casos de prueba del enunciado

Las pruebas manipulan las estructuras directamente (no a través de la interfaz). Se ejecutan con `npm test` y además desde el panel **Pruebas del enunciado** de la propia aplicación, que muestra el detalle paso a paso.

| Caso del enunciado | Dónde se prueba |
|---|---|
| **Inserción**: varias tareas con distintas prioridades y verificar el orden de extracción | `tests/heap.test.js`, `tests/pruebas.test.js` y panel "Inserción" |
| **Eliminación**: extraer elementos y comprobar que el heap se mantiene correcto | `tests/heap.test.js` (verifica `isValid()` tras cada operación, con prueba aleatoria de 500 elementos) y panel "Eliminación" |
| **Indexación**: buscar elementos aleatorios en el AVL con tiempos eficientes | `tests/avl.test.js` (50 000 nodos, 10 000 búsquedas) y panel "Indexación" |
| **Equilibrio**: insertar una secuencia desbalanceada y comprobar que se reestructura | `tests/avl.test.js` (las 4 rotaciones, secuencia 1..1023, prueba aleatoria de inserciones y eliminaciones) y panel "Equilibrio" |

Además, `tests/gestor.test.js` verifica que el heap y el AVL permanecen sincronizados en todas las operaciones del sistema, incluyendo una prueba aleatoria de 600 operaciones.

En total hay **35 pruebas automáticas**.

### Resultado de la prueba de indexación

Con 50 000 tareas en el AVL, la altura del árbol es **16**, por debajo de la cota teórica de un AVL (1,44 · log₂(n + 2) ≈ 22,5). Diez mil búsquedas aleatorias tardan entre **44 y 51 ms** en total en el equipo de desarrollo, es decir, unos 5 microsegundos por búsqueda.

### Invariantes verificadas

Cada estructura expone un método de validación que se usa en las pruebas:

- `MaxHeap.isValid()`: ningún nodo tiene más prioridad que su padre y el mapa de posiciones es coherente con el arreglo.
- `AVLTree.isValid()`: se cumple el orden de árbol binario de búsqueda, las alturas almacenadas son correctas y el factor de balance de cada nodo está entre -1 y 1.
- `GestorTareas.isConsistent()`: ambas estructuras son válidas y contienen exactamente las mismas tareas.

## Estructura del proyecto

```
├── index.html
├── package.json
├── src/
│   ├── main.js                    # conexión entre la interfaz y el gestor
│   ├── style.css
│   ├── models/
│   │   └── Tarea.js               # modelo de tarea y niveles de prioridad
│   ├── structures/
│   │   ├── MaxHeap.js             # montículo binario con mapa id → posición
│   │   └── AVLTree.js             # árbol AVL con las 4 rotaciones
│   ├── services/
│   │   ├── GestorTareas.js        # integra heap y AVL
│   │   └── Pruebas.js             # casos de prueba del enunciado (panel de la GUI)
│   └── ui/
│       └── render.js              # dibujo de la interfaz
└── tests/
    ├── heap.test.js
    ├── avl.test.js
    ├── gestor.test.js
    └── pruebas.test.js
```

## Limitaciones y posibles mejoras

- Los datos viven en memoria: al recargar la página se pierden. Se podría guardar en `localStorage` o exportar a JSON.
- Visualización gráfica (SVG) del AVL y del heap, con animación de las rotaciones.
- Editar la descripción y la fecha de una tarea desde la interfaz (la lógica de `actualizar` ya lo soporta).

class Nodo {
  constructor(clave, valor) {
    this.clave = clave;
    this.valor = valor;
    this.izq = null;
    this.der = null;
    this.altura = 1;
  }
}

const altura = (n) => (n ? n.altura : 0);
const actualizar = (n) => { n.altura = 1 + Math.max(altura(n.izq), altura(n.der)); };
const balance = (n) => (n ? altura(n.izq) - altura(n.der) : 0);

function rotarDerecha(y) {
  const x = y.izq;
  y.izq = x.der;
  x.der = y;
  actualizar(y);
  actualizar(x);
  return x;
}

function rotarIzquierda(x) {
  const y = x.der;
  x.der = y.izq;
  y.izq = x;
  actualizar(x);
  actualizar(y);
  return y;
}

export class AVLTree {
  #raiz = null;
  #size = 0;
  rotaciones = { LL: 0, RR: 0, LR: 0, RL: 0 };

  get size() { return this.#size; }
  get altura() { return altura(this.#raiz); }
  get raiz() { return this.#raiz; } // solo lectura: para dibujar el árbol

  insert(clave, valor) {
    this.#raiz = this.#insertar(this.#raiz, clave, valor);
    this.#size++;
  }

  search(clave) {
    let n = this.#raiz;
    while (n) {
      if (clave === n.clave) return n.valor;
      n = clave < n.clave ? n.izq : n.der;
    }
    return null;
  }

  has(clave) { return this.search(clave) !== null; }

  // Devuelve el valor eliminado, o null si la clave no existía
  delete(clave) {
    const res = { encontrado: false, valor: null };
    this.#raiz = this.#eliminar(this.#raiz, clave, res);
    if (res.encontrado) this.#size--;
    return res.encontrado ? res.valor : null;
  }

  // Valores ordenados por clave
  enOrden() {
    const salida = [];
    const recorrer = (n) => {
      if (!n) return;
      recorrer(n.izq);
      salida.push(n.valor);
      recorrer(n.der);
    };
    recorrer(this.#raiz);
    return salida;
  }

  // Verifica: orden BST, alturas correctas y balance en [-1, 1] en cada nodo
  isValid() {
    let ultima = -Infinity;
    const revisar = (n) => {
      if (!n) return 0;
      const hi = revisar(n.izq);
      if (hi < 0) return -1;
      if (n.clave <= ultima) return -1;
      ultima = n.clave;
      const hd = revisar(n.der);
      if (hd < 0) return -1;
      if (Math.abs(hi - hd) > 1) return -1;
      if (n.altura !== 1 + Math.max(hi, hd)) return -1;
      return n.altura;
    };
    return revisar(this.#raiz) >= 0;
  }

  #insertar(n, clave, valor) {
    if (!n) return new Nodo(clave, valor);
    if (clave < n.clave) n.izq = this.#insertar(n.izq, clave, valor);
    else if (clave > n.clave) n.der = this.#insertar(n.der, clave, valor);
    else throw new Error(`Clave duplicada: ${clave}`);
    return this.#rebalancear(n);
  }

  #eliminar(n, clave, res) {
    if (!n) return null;
    if (clave < n.clave) {
      n.izq = this.#eliminar(n.izq, clave, res);
    } else if (clave > n.clave) {
      n.der = this.#eliminar(n.der, clave, res);
    } else {
      if (!res.encontrado) {
        res.encontrado = true;
        res.valor = n.valor;
      }
      if (!n.izq || !n.der) return n.izq ?? n.der; // 0 o 1 hijo
      // 2 hijos: reemplazar por el sucesor en orden (mínimo del subárbol derecho)
      let s = n.der;
      while (s.izq) s = s.izq;
      n.clave = s.clave;
      n.valor = s.valor;
      n.der = this.#eliminar(n.der, s.clave, res);
    }
    return this.#rebalancear(n);
  }

  #rebalancear(n) {
    actualizar(n);
    const b = balance(n);
    if (b > 1) {
      if (balance(n.izq) < 0) {
        this.rotaciones.LR++;
        n.izq = rotarIzquierda(n.izq);
      } else {
        this.rotaciones.LL++;
      }
      return rotarDerecha(n);
    }
    if (b < -1) {
      if (balance(n.der) > 0) {
        this.rotaciones.RL++;
        n.der = rotarDerecha(n.der);
      } else {
        this.rotaciones.RR++;
      }
      return rotarIzquierda(n);
    }
    return n;
  }
}
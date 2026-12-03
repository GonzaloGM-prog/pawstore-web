import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

// El carrito vive en el navegador (localStorage), no en la base de datos.
// Así un visitante puede armar su carrito sin tener cuenta; recién se pide login al finalizar la compra.
//
// Cada línea del carrito = un producto + el perro para el que es + la cantidad:
//   { clave, producto: {...datos para mostrar}, perfilId, cantidad }
// (La API pide el perro en cada ítem porque ahí se controla la compatibilidad.)
const CarritoContext = createContext(null);
const CARRITO_KEY = "pawstore_carrito";
const MAX_POR_LINEA = 99;

const crearClave = (productoId, perfilId) => `${productoId}_${perfilId || "sin-perro"}`;
const limitar = (cantidad, producto) => Math.max(1, Math.min(cantidad, producto.stock, MAX_POR_LINEA));

function leerGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CARRITO_KEY));
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return []; // si no hay nada o el dato está dañado, se empieza con un carrito vacío
  }
}

export function CarritoProvider({ children }) {
  const [items, setItems] = useState(leerGuardado);

  // Cada vez que cambia el carrito, se guarda
  useEffect(() => {
    try {
      localStorage.setItem(CARRITO_KEY, JSON.stringify(items));
    } catch {
      // si el navegador bloquea localStorage, el carrito solo dura mientras la página esté abierta
    }
  }, [items]);

  // Agrega un producto. Si ya hay una línea igual (mismo producto y mismo perro), suma la cantidad.
  const agregar = (producto, perfilId = null, cantidad = 1) => {
    const clave = crearClave(producto._id, perfilId);
    const existente = items.find((item) => item.clave === clave);

    if (existente && existente.cantidad >= Math.min(producto.stock, MAX_POR_LINEA)) {
      toast.warning(`Ya tenés el máximo disponible de "${producto.nombre}" en el carrito.`);
      return;
    }

    setItems((anteriores) => {
      if (existente) {
        return anteriores.map((item) => (item.clave === clave ? { ...item, cantidad: limitar(item.cantidad + cantidad, producto) } : item));
      }
      // Se guarda solo lo necesario para mostrar la línea (no el producto entero)
      const resumen = {
        _id: producto._id,
        nombre: producto.nombre,
        marca: producto.marca,
        precio: producto.precio,
        imagen: producto.imagen,
        stock: producto.stock,
        tamanos: producto.tamanos || [],
        etapas: producto.etapas || [],
      };
      return [...anteriores, { clave, producto: resumen, perfilId, cantidad: limitar(cantidad, producto) }];
    });
    toast.success("Agregado al carrito 🛒");
  };

  const cambiarCantidad = (clave, cantidad) => {
    setItems((anteriores) => anteriores.map((item) => (item.clave === clave ? { ...item, cantidad: limitar(cantidad, item.producto) } : item)));
  };

  // Cambia el perro de una línea. Si ya existe otra línea con el mismo producto y ese perro, se juntan.
  const cambiarPerfil = (clave, perfilId) => {
    setItems((anteriores) => {
      const linea = anteriores.find((item) => item.clave === clave);
      if (!linea) return anteriores;
      const nuevaClave = crearClave(linea.producto._id, perfilId);
      const otra = anteriores.find((item) => item.clave === nuevaClave && item.clave !== clave);
      if (otra) {
        return anteriores
          .filter((item) => item.clave !== clave)
          .map((item) => (item.clave === nuevaClave ? { ...item, cantidad: limitar(item.cantidad + linea.cantidad, item.producto) } : item));
      }
      return anteriores.map((item) => (item.clave === clave ? { ...item, perfilId, clave: nuevaClave } : item));
    });
  };

  // A las líneas que no tienen perro (agregadas siendo visitante) se les asigna el perro indicado
  const asignarPerfilALasQueFalten = (perfilId) => {
    setItems((anteriores) => {
      if (!anteriores.some((item) => !item.perfilId)) return anteriores;
      const resultado = [];
      for (const item of anteriores) {
        const clave = item.perfilId ? item.clave : crearClave(item.producto._id, perfilId);
        const lineaNueva = item.perfilId ? item : { ...item, perfilId, clave };
        const indice = resultado.findIndex((r) => r.clave === clave);
        if (indice >= 0) {
          const suma = resultado[indice].cantidad + lineaNueva.cantidad;
          resultado[indice] = { ...resultado[indice], cantidad: limitar(suma, lineaNueva.producto) };
        } else {
          resultado.push(lineaNueva);
        }
      }
      return resultado;
    });
  };

  const quitar = (clave) => setItems((anteriores) => anteriores.filter((item) => item.clave !== clave));
  const vaciar = () => setItems([]);

  const valor = {
    items,
    cantidadTotal: items.reduce((suma, item) => suma + item.cantidad, 0),
    total: items.reduce((suma, item) => suma + item.cantidad * item.producto.precio, 0),
    agregar,
    cambiarCantidad,
    cambiarPerfil,
    asignarPerfilALasQueFalten,
    quitar,
    vaciar,
  };

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCarrito() {
  const contexto = useContext(CarritoContext);
  if (!contexto) throw new Error("useCarrito debe usarse dentro de <CarritoProvider>");
  return contexto;
}

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { obtenerProducto } from "../api/productosApi";
import { formatearPrecio } from "../utils/formato";
import { mensajeDeError } from "../utils/errores";
import BotonFavorito from "../components/BotonFavorito";
import BotonCarrito from "../components/BotonCarrito";
import Cargando from "../components/Cargando";

// Ruta dinámica: /producto/:id  (el :id cambia según el producto elegido)
export default function ProductoDetalle() {
  const { id } = useParams();
  const [producto, setProducto] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setProducto(null);
    setError("");
    obtenerProducto(id)
      .then(setProducto)
      .catch((e) => setError(mensajeDeError(e)));
  }, [id]);

  if (error) {
    return (
      <section className="py-16 text-center">
        <p className="text-4xl" aria-hidden="true">🦴</p>
        <p className="mt-3 font-bold">{error}</p>
        <Link to="/tienda" className="mt-4 inline-block font-bold text-marca-600 underline">Volver a la tienda</Link>
      </section>
    );
  }
  if (!producto) return <Cargando />;

  const dato = (titulo, lista) => (
    <p>
      <span className="font-bold">{titulo}: </span>
      <span className="capitalize">{lista.length > 0 ? lista.join(", ") : "todos"}</span>
    </p>
  );

  return (
    <div>
      <Link to="/tienda" className="text-sm font-semibold text-marca-600 hover:underline">← Volver a la tienda</Link>
      <article className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-white">
          {producto.imagen ? (
            <img src={producto.imagen} alt={producto.nombre} className="absolute inset-0 h-full w-full object-contain p-3" />
          ) : (
            <span className="flex h-full items-center justify-center text-7xl" aria-hidden="true">🦴</span>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-marca-600">{producto.categoria?.nombre}</p>
          <h1 className="text-3xl font-extrabold">{producto.nombre}</h1>
          <p className="text-stone-500 dark:text-stone-400">{producto.marca}</p>
          <p className="text-3xl font-extrabold">{formatearPrecio(producto.precio)}</p>
          <p className="text-stone-700 dark:text-stone-300">{producto.descripcion}</p>
          <div className="space-y-1 rounded-2xl bg-stone-100 p-4 text-sm dark:bg-stone-900">
            {dato("Tamaños aptos", producto.tamanos)}
            {dato("Etapas aptas", producto.etapas)}
            <p>
              <span className="font-bold">Stock: </span>
              {producto.stock > 0 ? `${producto.stock} disponibles` : "Agotado"}
            </p>
          </div>
          <div className="space-y-2">
            <BotonCarrito producto={producto} />
            <BotonFavorito producto={producto} />
          </div>
        </div>
      </article>
    </div>
  );
}
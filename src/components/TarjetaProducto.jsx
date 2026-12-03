import { Link } from "react-router";
import { formatearPrecio } from "../utils/formato";
import BotonFavorito from "./BotonFavorito";
import BotonCarrito from "./BotonCarrito";

export default function TarjetaProducto({ producto }) {
  const agotado = producto.stock === 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md dark:border-stone-800 dark:bg-stone-900">
      <Link to={`/producto/${producto._id}`} className="relative block aspect-square overflow-hidden bg-white">
        {producto.imagen ? (
          <img src={producto.imagen} alt={producto.nombre} loading="lazy" className="absolute inset-0 h-full w-full object-contain p-2" />
        ) : (
          <span className="flex h-full items-center justify-center text-5xl" aria-hidden="true">🦴</span>
        )}
        {agotado && (
          <span className="absolute left-2 top-2 rounded-full bg-stone-800 px-2.5 py-1 text-xs font-bold text-white">Agotado</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-marca-600">{producto.categoria?.nombre}</p>
        <Link to={`/producto/${producto._id}`} className="font-bold leading-snug hover:text-marca-600">
          {producto.nombre}
        </Link>
        <p className="text-sm text-stone-500 dark:text-stone-400">{producto.marca}</p>
        <p className="mt-auto pt-2 text-xl font-extrabold">{formatearPrecio(producto.precio)}</p>
        <div className="space-y-2 pt-2">
          <BotonCarrito producto={producto} />
          <BotonFavorito producto={producto} />
        </div>
      </div>
    </article>
  );
}
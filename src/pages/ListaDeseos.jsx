import { Link } from "react-router";
import { usePerfil } from "../context/PerfilContext";
import { formatearPrecio } from "../utils/formato";
import AvatarPerro from "../components/AvatarPerro";

// Favoritos del perro ACTIVO. Cada perro tiene su propia lista (se guarda en la base de datos).
export default function ListaDeseos() {
  const { perfilActivo, lista, quitarDeFavoritos } = usePerfil();

  if (!perfilActivo) {
    return (
      <section className="py-16 text-center">
        <p className="text-4xl" aria-hidden="true">🐕</p>
        <p className="mt-3 font-bold">Primero creá el perfil de tu perro.</p>
        <Link to="/mis-perros" className="mt-4 inline-block rounded-xl bg-marca-500 px-5 py-2.5 font-bold text-white">Crear perfil</Link>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-6 flex items-center gap-3">
        <AvatarPerro perfil={perfilActivo} tamano="h-12 w-12" />
        <h1 className="text-2xl font-extrabold">Favoritos de {perfilActivo.nombre}</h1>
      </div>

      {lista.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 py-16 text-center text-stone-500 dark:border-stone-700">
          Todavía no guardaste nada para {perfilActivo.nombre}.{" "}
          <Link to="/tienda" className="font-bold text-marca-600 underline">Ir a la tienda</Link>
        </p>
      ) : (
        <ul className="space-y-3">
          {lista.map((item) => (
            <li key={item._id} className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white">
                {item.producto.imagen ? (
                  <img src={item.producto.imagen} alt="" className="h-full w-full object-contain" />
                ) : (
                  <span className="flex h-full items-center justify-center text-2xl" aria-hidden="true">🦴</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link to={`/producto/${item.producto._id}`} className="font-bold hover:text-marca-600">{item.producto.nombre}</Link>
                <p className="text-sm text-stone-500">{formatearPrecio(item.producto.precio)}</p>
                {/* Si el perro cambió de etapa o tamaño, el backend avisa qué productos dejaron de servirle */}
                {!item.compatible && <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">⚠ Ya no es apto: {item.motivo}</p>}
              </div>
              <button
                type="button"
                onClick={() => quitarDeFavoritos(item.producto._id)}
                className="rounded-xl border border-stone-300 px-3 py-1.5 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
              >
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
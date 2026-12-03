import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { usePerfil } from "../context/PerfilContext";
import { esCompatible } from "../utils/compatibilidad";

// Botón "Agregar a favoritos" con la REGLA ESTRELLA:
//  - Sin sesión: lleva al login.
//  - Producto NO apto para el perro activo: botón deshabilitado + aviso con el motivo.
//  - Apto: agrega a la lista de ESE perro. (El backend vuelve a comprobar la regla.)
export default function BotonFavorito({ producto }) {
  const { estaLogueado } = useAuth();
  const { perfilActivo, estaEnLista, agregarAFavoritos, quitarDeFavoritos } = usePerfil();
  const navigate = useNavigate();
  const ubicacion = useLocation();

  const { compatible, motivo } = esCompatible(perfilActivo, producto);
  const enLista = estaEnLista(producto._id);

  const base = "w-full rounded-xl px-3 py-2 text-sm font-bold transition";

  if (!estaLogueado) {
    return (
      <button
        type="button"
        onClick={() => navigate("/login", { state: { desde: ubicacion.pathname + ubicacion.search } })}
        className={`${base} border border-stone-300 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800`}
      >
        ♡ Ingresá para guardar
      </button>
    );
  }

  if (enLista) {
    return (
      <button
        type="button"
        onClick={() => quitarDeFavoritos(producto._id)}
        className={`${base} bg-marca-100 text-marca-700 hover:bg-marca-200 dark:bg-stone-800 dark:text-marca-400`}
      >
        ♥ En favoritos de {perfilActivo.nombre} · Quitar
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={!compatible}
        onClick={() => agregarAFavoritos(producto)}
        className={`${base} ${
          compatible
            ? "border border-marca-500 text-marca-700 hover:bg-marca-50 dark:text-marca-400 dark:hover:bg-stone-800"
            : "cursor-not-allowed bg-stone-200 text-stone-400 dark:bg-stone-800 dark:text-stone-500"
        }`}
      >
        {perfilActivo ? `♡ Agregar para ${perfilActivo.nombre}` : "♡ Agregar a favoritos"}
      </button>
      {!compatible && (
        <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-400" role="alert">
          ⚠ No apto: {motivo}
        </p>
      )}
    </div>
  );
}

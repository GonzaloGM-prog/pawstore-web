import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { usePerfil } from "../context/PerfilContext";
import AvatarPerro from "./AvatarPerro";

// "¿Quién está comprando hoy?": muestra el perro activo y permite cambiar de perfil.
export default function SelectorPerfil() {
  const { estaLogueado } = useAuth();
  const { perfiles, perfilActivo, seleccionarPerfil } = usePerfil();
  const [abierto, setAbierto] = useState(false);

  if (!estaLogueado) return null;

  // Todavía no cargó ningún perro: invitamos a crear el primero
  if (perfiles.length === 0) {
    return (
      <Link to="/mis-perros" className="rounded-xl border border-dashed border-marca-400 px-3 py-1.5 text-sm font-semibold text-marca-600">
        ＋ Agregar mi perro
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        className="flex items-center gap-2 rounded-full border border-stone-300 py-1 pl-1 pr-3 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
      >
        <AvatarPerro perfil={perfilActivo} tamano="h-7 w-7" />
        {perfilActivo?.nombre} ▾
      </button>

      {abierto && (
        <div
          className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-stone-200 bg-white p-2 shadow-lg dark:border-stone-700 dark:bg-stone-900"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-2 py-1 text-xs font-bold uppercase text-stone-400">Comprando para</p>
          {perfiles.map((perfil) => (
            <button
              key={perfil._id}
              type="button"
              onClick={() => {
                seleccionarPerfil(perfil._id);
                setAbierto(false);
              }}
              className={`flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-sm hover:bg-stone-100 dark:hover:bg-stone-800 ${
                perfil._id === perfilActivo?._id ? "bg-marca-50 dark:bg-stone-800" : ""
              }`}
            >
              <AvatarPerro perfil={perfil} tamano="h-8 w-8" />
              <span>
                <span className="block font-bold">{perfil.nombre}</span>
                <span className="block text-xs capitalize text-stone-500">
                  {perfil.tamano} · {perfil.etapa}
                </span>
              </span>
            </button>
          ))}
          <Link
            to="/mis-perros"
            onClick={() => setAbierto(false)}
            className="mt-1 block rounded-xl px-2 py-2 text-sm font-semibold text-marca-600 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            Administrar mis perros
          </Link>
        </div>
      )}
    </div>
  );
}

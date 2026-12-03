import { useTema } from "../context/TemaContext";

export default function BotonTema() {
  const { oscuro, alternarTema } = useTema();
  return (
    <button
      type="button"
      onClick={alternarTema}
      aria-label={oscuro ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      title={oscuro ? "Tema claro" : "Tema oscuro"}
      className="rounded-full p-2 text-lg transition hover:bg-stone-200 dark:hover:bg-stone-800"
    >
      {oscuro ? "☀️" : "🌙"}
    </button>
  );
}

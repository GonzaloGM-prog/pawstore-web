// Botones Anterior / Siguiente. Usa los datos que manda el backend en "paginacion".
export default function Paginacion({ paginacion, onCambiar }) {
  if (!paginacion || paginacion.totalPaginas <= 1) return null;
  return (
    <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Paginación">
      <button
        type="button"
        disabled={!paginacion.hayAnterior}
        onClick={() => onCambiar(paginacion.pagina - 1)}
        className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700"
      >
        ← Anterior
      </button>
      <span className="text-sm text-stone-500">
        Página {paginacion.pagina} de {paginacion.totalPaginas}
      </span>
      <button
        type="button"
        disabled={!paginacion.haySiguiente}
        onClick={() => onCambiar(paginacion.pagina + 1)}
        className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700"
      >
        Siguiente →
      </button>
    </nav>
  );
}

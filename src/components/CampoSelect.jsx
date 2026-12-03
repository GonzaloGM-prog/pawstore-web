// Desplegable reutilizable con etiqueta y mensaje de error (para react-hook-form)
export default function CampoSelect({ label, error, opciones, ref, ...props }) {
  const id = props.name;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-stone-700 dark:text-stone-300">
        {label}
      </label>
      <select
        id={id}
        ref={ref}
        aria-invalid={error ? "true" : "false"}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 capitalize text-stone-900 outline-none transition
          focus:ring-2 focus:ring-marca-400 dark:bg-stone-900 dark:text-stone-100
          ${error ? "border-red-500" : "border-stone-300 dark:border-stone-700"}`}
        {...props}
      >
        <option value="">Elegí una opción</option>
        {opciones.map((opcion) => (
          <option key={opcion} value={opcion}>
            {opcion}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">
          {error.message}
        </p>
      )}
    </div>
  );
}

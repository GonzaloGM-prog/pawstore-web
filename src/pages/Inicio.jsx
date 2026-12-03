import { Link } from "react-router";

export default function Inicio() {
  return (
    <section className="rounded-3xl bg-marca-50 px-6 py-14 text-center dark:bg-stone-900 md:py-20">
      <p className="text-5xl" aria-hidden="true">🐶</p>
      <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-extrabold leading-tight md:text-5xl">
        Todo lo que tu perro necesita, <span className="text-marca-600">elegido para él</span>
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-stone-600 dark:text-stone-300">
        Creá el perfil de tu perro y te mostramos solo los productos aptos para su tamaño y etapa de vida.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/tienda" className="rounded-xl bg-marca-500 px-6 py-3 font-bold text-white hover:bg-marca-600">
          Ver la tienda
        </Link>
        <Link
          to="/registro"
          className="rounded-xl border border-stone-300 px-6 py-3 font-bold hover:bg-white dark:border-stone-700 dark:hover:bg-stone-800"
        >
          Crear cuenta
        </Link>
      </div>
    </section>
  );
}

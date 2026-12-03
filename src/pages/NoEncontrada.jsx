import { Link } from "react-router";

export default function NoEncontrada() {
  return (
    <section className="py-16 text-center">
      <p className="text-5xl" aria-hidden="true">🦴</p>
      <h1 className="mt-3 text-3xl font-extrabold">Página no encontrada</h1>
      <p className="mt-2 text-stone-500 dark:text-stone-400">Parece que tu perro enterró esta página.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-marca-500 px-5 py-2.5 font-bold text-white hover:bg-marca-600">
        Volver al inicio
      </Link>
    </section>
  );
}

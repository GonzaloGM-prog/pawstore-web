import { Outlet } from "react-router";
import Navbar from "./Navbar";

// Estructura común a todas las páginas: barra arriba, contenido (Outlet) al medio, pie abajo.
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-stone-200 py-6 text-center text-sm text-stone-500 dark:border-stone-800 dark:text-stone-400">
        🐾 PawStore · Todo para tu perro
      </footer>
    </div>
  );
}

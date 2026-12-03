import { NavLink, Outlet } from "react-router";

// Estructura del panel: título, pestañas y, debajo, la sección elegida (Outlet).
const SECCIONES = [
  { ruta: "productos", texto: "Productos" },
  { ruta: "categorias", texto: "Categorías" },
  { ruta: "pedidos", texto: "Pedidos" },
  { ruta: "usuarios", texto: "Usuarios" },
];

export default function AdminLayout() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Panel de administración</h1>
        <nav className="mt-3 flex flex-wrap gap-2" aria-label="Secciones del panel">
          {SECCIONES.map((s) => (
            <NavLink
              key={s.ruta}
              to={s.ruta}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2 text-sm font-bold transition ${
                  isActive ? "bg-marca-500 text-white" : "bg-stone-200 text-stone-700 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                }`
              }
            >
              {s.texto}
            </NavLink>
          ))}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}

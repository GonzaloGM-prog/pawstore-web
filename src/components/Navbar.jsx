import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { useCarrito } from "../context/CarritoContext";
import BotonTema from "./BotonTema";
import SelectorPerfil from "./SelectorPerfil";

export default function Navbar() {
  const { usuario, estaLogueado, esAdmin, logout } = useAuth();
  const { cantidadTotal } = useCarrito();
  const [abierto, setAbierto] = useState(false); // menú desplegable en celular
  const navigate = useNavigate();

  const cerrarSesion = () => {
    logout();
    setAbierto(false);
    toast.info("Cerraste sesión");
    navigate("/");
  };

  // NavLink recibe isActive para marcar el enlace de la página actual
  const claseLink = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-marca-100 text-marca-700 dark:bg-stone-800 dark:text-marca-400"
        : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-marca-600" onClick={() => setAbierto(false)}>
          <span aria-hidden="true">🐾</span> PawStore
        </Link>

        {/* Botón hamburguesa: solo se ve en pantallas chicas */}
        <button
          type="button"
          className="rounded-lg p-2 md:hidden"
          aria-label="Abrir menú"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          {abierto ? "✕" : "☰"}
        </button>

        <div
          className={`${abierto ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-1 border-b border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950
            md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 dark:md:bg-transparent`}
          onClick={() => setAbierto(false)}
        >
          <NavLink to="/" end className={claseLink}>Inicio</NavLink>
          <NavLink to="/tienda" className={claseLink}>Tienda</NavLink>
          {estaLogueado && <NavLink to="/favoritos" className={claseLink}>Favoritos</NavLink>}
          {estaLogueado && <NavLink to="/mis-pedidos" className={claseLink}>Mis pedidos</NavLink>}
          {esAdmin && <NavLink to="/admin" className={claseLink}>Administración</NavLink>}

          <div className="mt-2 flex items-center gap-2 md:ml-3 md:mt-0">
            <BotonTema />
            <NavLink to="/carrito" className="relative rounded-full p-2 text-lg transition hover:bg-stone-200 dark:hover:bg-stone-800" aria-label={`Carrito, ${cantidadTotal} productos`}>
              🛒
              {cantidadTotal > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-marca-500 px-1 text-xs font-bold text-white">
                  {cantidadTotal}
                </span>
              )}
            </NavLink>
            {estaLogueado ? (
              <>
                <SelectorPerfil />
                <span className="text-sm text-stone-500 dark:text-stone-400">Hola, {usuario.nombre.split(" ")[0]}</span>
                <button
                  type="button"
                  onClick={cerrarSesion}
                  className="rounded-xl border border-stone-300 px-3 py-1.5 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-xl px-3 py-1.5 text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800">
                  Ingresar
                </Link>
                <Link to="/registro" className="rounded-xl bg-marca-500 px-3.5 py-1.5 text-sm font-bold text-white hover:bg-marca-600">
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

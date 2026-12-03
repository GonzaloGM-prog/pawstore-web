import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import Swal from "sweetalert2";
import { useAuth } from "../context/AuthContext";
import { usePerfil } from "../context/PerfilContext";
import { useCarrito } from "../context/CarritoContext";
import { esCompatible } from "../utils/compatibilidad";
import { formatearPrecio } from "../utils/formato";

export default function Carrito() {
  const { estaLogueado } = useAuth();
  const { perfiles, perfilActivo } = usePerfil();
  const { items, total, cantidadTotal, cambiarCantidad, cambiarPerfil, asignarPerfilALasQueFalten, quitar, vaciar } = useCarrito();
  const navigate = useNavigate();

  // Si el usuario ya tiene un perro activo, las líneas sin perro (agregadas de visitante) pasan a ser de ese perro
  useEffect(() => {
    if (estaLogueado && perfilActivo) asignarPerfilALasQueFalten(perfilActivo._id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaLogueado, perfilActivo?._id]);

  // Para cada línea: ¿qué perro tiene elegido y es apto? (solo se controla con sesión iniciada)
  const lineas = items.map((item) => {
    const perfil = perfiles.find((p) => p._id === item.perfilId) || null;
    const { compatible, motivo } = esCompatible(perfil, item.producto);
    const sinStock = item.producto.stock === 0;
    return { item, perfil, compatible, motivo, sinStock };
  });

  // Hay problemas que impiden finalizar la compra (solo si ya inició sesión)
  const hayProblemas = estaLogueado && lineas.some((l) => !l.perfil || !l.compatible || l.sinStock);

  const vaciarCarrito = async () => {
    const respuesta = await Swal.fire({
      title: "¿Vaciar el carrito?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, vaciar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#cf5c26",
    });
    if (respuesta.isConfirmed) vaciar();
  };

  if (items.length === 0) {
    return (
      <section className="py-16 text-center">
        <p className="text-5xl" aria-hidden="true">🛒</p>
        <h1 className="mt-3 text-2xl font-extrabold">Tu carrito está vacío</h1>
        <p className="mt-2 text-stone-500">Sumá productos desde la tienda.</p>
        <Link to="/tienda" className="mt-5 inline-block rounded-xl bg-marca-500 px-5 py-2.5 font-bold text-white hover:bg-marca-600">
          Ir a la tienda
        </Link>
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section>
        <h1 className="mb-4 text-2xl font-extrabold">Mi carrito</h1>
        <ul className="space-y-3">
          {lineas.map(({ item, perfil, compatible, motivo, sinStock }) => (
            <li key={item.clave} className="rounded-2xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
              <div className="flex gap-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-white">
                  {item.producto.imagen ? (
                    <img src={item.producto.imagen} alt="" className="h-full w-full object-contain" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-3xl" aria-hidden="true">🦴</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <Link to={`/producto/${item.producto._id}`} className="font-bold hover:text-marca-600">{item.producto.nombre}</Link>
                  <p className="text-sm text-stone-500">{item.producto.marca} · {formatearPrecio(item.producto.precio)} c/u</p>

                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    {/* Cantidad */}
                    <div className="flex items-center rounded-xl border border-stone-300 dark:border-stone-700">
                      <button type="button" onClick={() => cambiarCantidad(item.clave, item.cantidad - 1)} disabled={item.cantidad <= 1} aria-label="Restar uno" className="px-3 py-1 text-lg disabled:opacity-30">−</button>
                      <span className="min-w-8 text-center font-bold" aria-live="polite">{item.cantidad}</span>
                      <button type="button" onClick={() => cambiarCantidad(item.clave, item.cantidad + 1)} disabled={item.cantidad >= Math.min(item.producto.stock, 99)} aria-label="Sumar uno" className="px-3 py-1 text-lg disabled:opacity-30">＋</button>
                    </div>

                    {/* Perro al que va dirigido (solo con sesión) */}
                    {estaLogueado && (
                      <label className="flex items-center gap-2 text-sm">
                        <span className="font-semibold">Para:</span>
                        <select
                          value={perfil?._id || ""}
                          onChange={(e) => cambiarPerfil(item.clave, e.target.value || null)}
                          className="rounded-xl border border-stone-300 bg-white px-2 py-1 dark:border-stone-700 dark:bg-stone-900"
                        >
                          <option value="">Elegí un perro</option>
                          {perfiles.map((p) => (
                            <option key={p._id} value={p._id}>{p.nombre}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>

                  {estaLogueado && !perfil && <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">⚠ Elegí para qué perro es este producto.</p>}
                  {perfil && !compatible && <p className="mt-2 text-xs text-amber-700 dark:text-amber-400" role="alert">⚠ No apto para {perfil.nombre}: {motivo}</p>}
                  {sinStock && <p className="mt-2 text-xs text-red-600" role="alert">Este producto se quedó sin stock. Quitalo para continuar.</p>}
                </div>

                <div className="flex flex-col items-end justify-between">
                  <p className="font-extrabold">{formatearPrecio(item.cantidad * item.producto.precio)}</p>
                  <button type="button" onClick={() => quitar(item.clave)} className="text-sm font-semibold text-red-600 hover:underline">Quitar</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <button type="button" onClick={vaciarCarrito} className="mt-4 text-sm font-semibold text-stone-500 underline">Vaciar carrito</button>
      </section>

      {/* Resumen */}
      <aside className="h-fit space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h2 className="text-lg font-extrabold">Resumen</h2>
        <div className="flex justify-between text-sm"><span>Productos ({cantidadTotal})</span><span>{formatearPrecio(total)}</span></div>
        <div className="flex justify-between border-t border-stone-200 pt-3 text-xl font-extrabold dark:border-stone-700"><span>Total</span><span>{formatearPrecio(total)}</span></div>

        {!estaLogueado && (
          <p className="rounded-xl bg-marca-50 p-3 text-sm dark:bg-stone-800">
            Para finalizar la compra te pedimos que inicies sesión y elijas para qué perro es cada producto.
          </p>
        )}
        {estaLogueado && perfiles.length === 0 && (
          <Link to="/mis-perros" className="block rounded-xl border border-dashed border-marca-400 p-3 text-center text-sm font-semibold text-marca-600">
            Primero creá el perfil de tu perro
          </Link>
        )}
        {hayProblemas && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-stone-800 dark:text-amber-400">Resolvé los avisos de arriba para continuar.</p>}

        <button
          type="button"
          disabled={hayProblemas}
          onClick={() => navigate("/checkout")}
          className="w-full rounded-xl bg-marca-500 py-2.5 font-bold text-white hover:bg-marca-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {estaLogueado ? "Finalizar compra" : "Iniciar sesión y comprar"}
        </button>
        <Link to="/tienda" className="block text-center text-sm font-semibold text-marca-600 hover:underline">Seguir comprando</Link>
      </aside>
    </div>
  );
}
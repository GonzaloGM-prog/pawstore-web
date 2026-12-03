import { useEffect, useState } from "react";
import { Link } from "react-router";
import { listarMisPedidos } from "../api/pedidosApi";
import { formatearFecha, formatearPrecio } from "../utils/formato";
import { mensajeDeError } from "../utils/errores";
import EstadoBadge from "../components/EstadoBadge";
import Cargando from "../components/Cargando";

export default function MisPedidos() {
  const [pedidos, setPedidos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    listarMisPedidos()
      .then(setPedidos)
      .catch((e) => setError(mensajeDeError(e)));
  }, []);

  if (error) return <p className="py-16 text-center font-bold text-red-600">{error}</p>;
  if (!pedidos) return <Cargando />;

  return (
    <section>
      <h1 className="mb-4 text-2xl font-extrabold">Mis pedidos</h1>

      {pedidos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 py-16 text-center text-stone-500 dark:border-stone-700">
          Todavía no hiciste ningún pedido.{" "}
          <Link to="/tienda" className="font-bold text-marca-600 underline">Ir a la tienda</Link>
        </p>
      ) : (
        <ul className="space-y-3">
          {pedidos.map((pedido) => {
            const cancelado = pedido.estado === "cancelado";
            return (
            <li key={pedido._id}>
              {/* Los pedidos cancelados se ven apagados (menos opacidad) y con el total tachado */}
              <Link
                to={`/mis-pedidos/${pedido._id}`}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-marca-400 dark:border-stone-800 dark:bg-stone-900 ${
                  cancelado ? "opacity-55 hover:opacity-100" : ""
                }`}
              >
                <div>
                  <p className="font-extrabold">{pedido.codigo}</p>
                  <p className="text-sm text-stone-500">
                    {formatearFecha(pedido.createdAt)} · {pedido.items.length} {pedido.items.length === 1 ? "producto" : "productos"} ·{" "}
                    {pedido.tipoEntrega === "retiro" ? "Retiro en el local" : "Envío a domicilio"}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <EstadoBadge valor={pedido.estado} tipoEntrega={pedido.tipoEntrega} />
                    <EstadoBadge valor={pedido.estadoPago} tipo="pago" />
                  </div>
                </div>
                <p className={`text-xl font-extrabold ${cancelado ? "line-through" : ""}`}>{formatearPrecio(pedido.total)}</p>
              </Link>
            </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

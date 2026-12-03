import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { cancelarPedido, obtenerPedido } from "../api/pedidosApi";
import { formatearFecha, formatearPrecio } from "../utils/formato";
import { mensajeDeError } from "../utils/errores";
import EstadoBadge from "../components/EstadoBadge";
import Cargando from "../components/Cargando";

// Ruta dinámica: /mis-pedidos/:id. También es la pantalla de confirmación después de comprar.
export default function PedidoDetalle() {
  const { id } = useParams();
  const ubicacion = useLocation();
  const esNuevo = ubicacion.state?.nuevo === true; // viene recién del checkout
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    obtenerPedido(id)
      .then(setPedido)
      .catch((e) => setError(mensajeDeError(e)));
  }, [id]);

  if (error) {
    return (
      <section className="py-16 text-center">
        <p className="font-bold">{error}</p>
        <Link to="/mis-pedidos" className="mt-3 inline-block font-bold text-marca-600 underline">Volver a mis pedidos</Link>
      </section>
    );
  }
  if (!pedido) return <Cargando />;

  // Solo se puede cancelar mientras el pedido esté pendiente o preparando
  const sePuedeCancelar = pedido.estado === "pendiente" || pedido.estado === "preparando";

  const cancelar = async () => {
    const respuesta = await Swal.fire({
      title: "¿Cancelar este pedido?",
      text: "Los productos vuelven al stock.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "No",
      confirmButtonColor: "#cf5c26",
    });
    if (!respuesta.isConfirmed) return;
    try {
      setPedido(await cancelarPedido(pedido._id));
      toast.info("Pedido cancelado");
    } catch (e) {
      toast.error(mensajeDeError(e));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {esNuevo && (
        <div className="rounded-2xl bg-green-50 p-5 text-center dark:bg-stone-900">
          <p className="text-4xl" aria-hidden="true">🎉</p>
          <h1 className="mt-1 text-2xl font-extrabold text-green-800 dark:text-green-400">¡Gracias por tu compra!</h1>
          <p className="text-sm text-stone-600 dark:text-stone-300">Recibimos tu pedido {pedido.codigo}.</p>
        </div>
      )}

      <section className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold">Pedido {pedido.codigo}</h2>
            <p className="text-sm text-stone-500">{formatearFecha(pedido.createdAt)}</p>
          </div>
          <div className="flex gap-2">
            <EstadoBadge valor={pedido.estado} tipoEntrega={pedido.tipoEntrega} />
            <EstadoBadge valor={pedido.estadoPago} tipo="pago" />
          </div>
        </div>

        <ul className="mt-4 divide-y divide-stone-200 dark:divide-stone-800">
          {pedido.items.map((item) => (
            <li key={`${item.producto}-${item.perfil}`} className="flex justify-between gap-3 py-3 text-sm">
              <span>
                <Link to={`/producto/${item.producto}`} className="font-bold hover:text-marca-600">{item.nombre}</Link>
                <span className="block text-stone-500">
                  {item.cantidad} × {formatearPrecio(item.precioUnitario)} · para {item.perfilNombre}
                </span>
              </span>
              <span className="shrink-0 font-semibold">{formatearPrecio(item.subtotal)}</span>
            </li>
          ))}
        </ul>

        <div className="flex justify-between border-t border-stone-200 pt-3 text-xl font-extrabold dark:border-stone-700">
          <span>Total</span>
          <span>{formatearPrecio(pedido.total)}</span>
        </div>
      </section>

      <section className="space-y-1 rounded-2xl border border-stone-200 bg-white p-5 text-sm dark:border-stone-800 dark:bg-stone-900">
        {pedido.tipoEntrega === "retiro" ? (
          <p><span className="font-bold">Retiro en el local: </span>{pedido.lugarRetiro}</p>
        ) : (
          <p><span className="font-bold">Envío a: </span>{pedido.direccionEnvio}</p>
        )}
        <p><span className="font-bold">Método de pago: </span><span className="capitalize">{pedido.metodoPago}</span></p>
      </section>

      {/* Instrucciones según el método de pago */}
      {pedido.estadoPago === "pendiente" && pedido.estado !== "cancelado" && (
        <section className="rounded-2xl bg-amber-50 p-5 text-sm text-amber-900 dark:bg-stone-900 dark:text-amber-300">
          {pedido.metodoPago === "transferencia" ? (
            <p>
              Para completar el pago, transferí {formatearPrecio(pedido.total)} al alias <strong>pawstore.tienda</strong> e indicá
              la referencia <strong>{pedido.codigo}</strong>. Cuando confirmemos la transferencia, el pago figurará como "pagado".
            </p>
          ) : (
            <p>Pagás en efectivo {pedido.tipoEntrega === "retiro" ? "al retirar el pedido en el local" : "al recibir el pedido"}. Cuando lo confirmemos, el pago figurará como "pagado".</p>
          )}
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/mis-pedidos" className="font-semibold text-marca-600 hover:underline">← Mis pedidos</Link>
        {sePuedeCancelar && (
          <button type="button" onClick={cancelar} className="rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-stone-800">
            Cancelar pedido
          </button>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { usePerfil } from "../context/PerfilContext";
import { useCarrito } from "../context/CarritoContext";
import { crearPedido } from "../api/pedidosApi";
import { checkoutSchema } from "../schemas/checkoutSchemas";
import { esCompatible } from "../utils/compatibilidad";
import { SUCURSAL_RETIRO } from "../utils/constantes";
import { formatearPrecio } from "../utils/formato";
import { mensajeDeError } from "../utils/errores";
import CampoFormulario from "../components/CampoFormulario";
import Cargando from "../components/Cargando";

// Cómo se recibe el pedido
const OPCIONES_ENTREGA = [
  { valor: "envio", titulo: "Envío a domicilio", detalle: "Lo llevamos a tu dirección." },
  { valor: "retiro", titulo: "Retiro en el local", detalle: `Lo retirás en: ${SUCURSAL_RETIRO}` },
];

// Opciones de pago. "tarjeta" es una SIMULACIÓN: no se cobra nada y solo se pide el final de la tarjeta.
const OPCIONES_PAGO = [
  { valor: "efectivo", titulo: "Efectivo", detalle: "Pagás al recibir o al retirar. El pedido queda con pago pendiente." },
  { valor: "transferencia", titulo: "Transferencia", detalle: "Te damos los datos al confirmar. El pago queda pendiente hasta que lo confirmemos." },
  { valor: "tarjeta", titulo: "Tarjeta", detalle: "Se acredita al instante." },
];

export default function Checkout() {
  const { usuario } = useAuth();
  const { perfiles, cargando } = usePerfil();
  const { items, total, vaciar } = useCarrito();
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    // La dirección viene precargada con la de la cuenta (si la cargó al registrarse)
    defaultValues: { tipoEntrega: "envio", direccionEnvio: usuario?.direccion ?? "", metodoPago: "efectivo", ultimosDigitos: "" },
  });
  const metodoPago = watch("metodoPago");
  const tipoEntrega = watch("tipoEntrega");

  if (cargando) return <Cargando />;

  // Carrito vacío: no hay nada que comprar
  if (items.length === 0) {
    return (
      <section className="py-16 text-center">
        <p className="font-bold">Tu carrito está vacío.</p>
        <Link to="/tienda" className="mt-3 inline-block font-bold text-marca-600 underline">Ir a la tienda</Link>
      </section>
    );
  }

  // Antes de pedir los datos de pago, cada línea tiene que tener perro, ser apta y tener stock
  const hayProblemas = items.some((item) => {
    const perfil = perfiles.find((p) => p._id === item.perfilId);
    return !perfil || !esCompatible(perfil, item.producto).compatible || item.producto.stock === 0;
  });

  if (hayProblemas) {
    return (
      <section className="mx-auto max-w-md py-16 text-center">
        <p className="text-4xl" aria-hidden="true">⚠️</p>
        <p className="mt-3 font-bold">Hay productos del carrito que necesitan tu atención.</p>
        <p className="mt-1 text-sm text-stone-500">Falta elegir el perro, o algún producto no es apto o se quedó sin stock.</p>
        <Link to="/carrito" className="mt-4 inline-block rounded-xl bg-marca-500 px-5 py-2.5 font-bold text-white hover:bg-marca-600">Volver al carrito</Link>
      </section>
    );
  }

  const alEnviar = async (datos) => {
    setEnviando(true);
    try {
      const pedido = await crearPedido({
        // Solo ids y cantidades: el servidor busca los precios reales
        items: items.map((item) => ({ productoId: item.producto._id, perfilId: item.perfilId, cantidad: item.cantidad })),
        tipoEntrega: datos.tipoEntrega,
        // La dirección solo se manda si es con envío
        ...(datos.tipoEntrega === "envio" && { direccionEnvio: datos.direccionEnvio }),
        metodoPago: datos.metodoPago,
        ...(datos.metodoPago === "tarjeta" && { ultimosDigitos: datos.ultimosDigitos }),
      });
      // Pedido creado: se va a la confirmación y recién después se vacía el carrito
      navigate(`/mis-pedidos/${pedido._id}`, { replace: true, state: { nuevo: true } });
      vaciar();
    } catch (error) {
      const estado = error.response?.status;
      const mensaje = mensajeDeError(error);
      if (estado === 402) toast.error(mensaje); // pago rechazado
      else if (estado === 400 || estado === 409 || estado === 404) toast.warning(`${mensaje} Revisá tu carrito.`);
      else toast.error(mensaje);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <form onSubmit={handleSubmit(alEnviar)} noValidate className="space-y-6">
        <h1 className="text-2xl font-extrabold">Finalizar compra</h1>

        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-extrabold">1. Entrega</h2>
          {OPCIONES_ENTREGA.map((opcion) => (
            <label
              key={opcion.valor}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                tipoEntrega === opcion.valor ? "border-marca-500 bg-marca-50 dark:bg-stone-800" : "border-stone-200 dark:border-stone-700"
              }`}
            >
              <input type="radio" value={opcion.valor} className="mt-1" {...register("tipoEntrega")} />
              <span>
                <span className="block font-bold">{opcion.titulo}</span>
                <span className="block text-sm text-stone-500 dark:text-stone-400">{opcion.detalle}</span>
              </span>
            </label>
          ))}
          {/* La dirección solo se pide si el pedido es con envío */}
          {tipoEntrega === "envio" && (
            <CampoFormulario label="Dirección de envío" autoComplete="street-address" error={errors.direccionEnvio} {...register("direccionEnvio")} />
          )}
        </section>

        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-extrabold">2. Método de pago</h2>
          {OPCIONES_PAGO.map((opcion) => (
            <label
              key={opcion.valor}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                metodoPago === opcion.valor ? "border-marca-500 bg-marca-50 dark:bg-stone-800" : "border-stone-200 dark:border-stone-700"
              }`}
            >
              <input type="radio" value={opcion.valor} className="mt-1" {...register("metodoPago")} />
              <span>
                <span className="block font-bold">{opcion.titulo}</span>
                <span className="block text-sm text-stone-500 dark:text-stone-400">{opcion.detalle}</span>
              </span>
            </label>
          ))}
          {errors.metodoPago && <p role="alert" className="text-sm text-red-600">{errors.metodoPago.message}</p>}

          {/* Este campo aparece solo si se elige tarjeta */}
          {metodoPago === "tarjeta" && (
            <CampoFormulario
              label="Últimos 4 dígitos de la tarjeta"
              inputMode="numeric"
              maxLength={4}
              placeholder="1234"
              autoComplete="off"
              error={errors.ultimosDigitos}
              {...register("ultimosDigitos")}
            />
          )}
        </section>

        <button type="submit" disabled={enviando} className="w-full rounded-xl bg-marca-500 py-3 text-lg font-bold text-white hover:bg-marca-600 disabled:opacity-60">
          {enviando ? "Procesando..." : `Confirmar pedido · ${formatearPrecio(total)}`}
        </button>
      </form>

      {/* Resumen del pedido */}
      <aside className="h-fit space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h2 className="text-lg font-extrabold">Tu pedido</h2>
        <ul className="space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.clave} className="flex justify-between gap-3">
              <span>
                {item.cantidad} × {item.producto.nombre}
                <span className="block text-xs text-stone-500">Para {perfiles.find((p) => p._id === item.perfilId)?.nombre}</span>
              </span>
              <span className="shrink-0 font-semibold">{formatearPrecio(item.cantidad * item.producto.precio)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-stone-200 pt-3 text-xl font-extrabold dark:border-stone-700">
          <span>Total</span>
          <span>{formatearPrecio(total)}</span>
        </div>
        <Link to="/carrito" className="block text-center text-sm font-semibold text-marca-600 hover:underline">← Volver al carrito</Link>
      </aside>
    </div>
  );
}

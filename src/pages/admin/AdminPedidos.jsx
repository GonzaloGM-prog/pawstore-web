import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { cambiarEstadoPedido, confirmarPagoPedido, listarPedidosAdmin } from "../../api/adminApi";
import { ESTADOS_PEDIDO, TRANSICIONES } from "../../utils/constantes";
import { formatearFecha, formatearPrecio } from "../../utils/formato";
import { mensajeDeError } from "../../utils/errores";
import EstadoBadge, { textoEstado } from "../../components/EstadoBadge";
import Paginacion from "../../components/Paginacion";
import Cargando from "../../components/Cargando";

// Una tarjeta por pedido: resumen, detalle desplegable y botones de acción
function TarjetaPedido({ pedido, onEstado, onPago }) {
  const [abierto, setAbierto] = useState(false);
  const retiro = pedido.tipoEntrega === "retiro";

  const siguientes = TRANSICIONES[pedido.estado].filter((e) => e !== "cancelado"); // estados a los que puede avanzar
  const sePuedeCancelar = TRANSICIONES[pedido.estado].includes("cancelado");
  const sePuedeConfirmarPago = pedido.estadoPago === "pendiente" && pedido.estado !== "cancelado";

  return (
    <li className={`rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 ${pedido.estado === "cancelado" ? "opacity-55" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-extrabold">{pedido.codigo}</p>
          <p className="text-sm text-stone-500">{formatearFecha(pedido.createdAt)}</p>
          <p className="mt-1 text-sm">
            <span className="font-semibold">{pedido.usuario?.nombre ?? "Usuario eliminado"}</span>
            {pedido.usuario?.email && <span className="text-stone-500"> · {pedido.usuario.email}</span>}
          </p>
          <p className="text-sm text-stone-500">
            {retiro ? "Retiro en el local" : "Envío a domicilio"} · Pago: <span className="capitalize">{pedido.metodoPago}</span>
          </p>
        </div>
        <div className="text-right">
          <p className={`text-xl font-extrabold ${pedido.estado === "cancelado" ? "line-through" : ""}`}>{formatearPrecio(pedido.total)}</p>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <EstadoBadge valor={pedido.estado} tipoEntrega={pedido.tipoEntrega} />
            <EstadoBadge valor={pedido.estadoPago} tipo="pago" />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        {sePuedeConfirmarPago && (
          <button type="button" onClick={() => onPago(pedido)} className="rounded-lg bg-green-600 px-3 py-1.5 font-semibold text-white hover:bg-green-700">
            Confirmar pago
          </button>
        )}
        {siguientes.map((estado) => (
          <button key={estado} type="button" onClick={() => onEstado(pedido, estado)} className="rounded-lg bg-marca-500 px-3 py-1.5 font-semibold text-white hover:bg-marca-600">
            Marcar como {textoEstado(estado, pedido.tipoEntrega)}
          </button>
        ))}
        {sePuedeCancelar && (
          <button type="button" onClick={() => onEstado(pedido, "cancelado")} className="rounded-lg border border-red-300 px-3 py-1.5 font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-stone-800">
            Cancelar pedido
          </button>
        )}
        <button type="button" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} className="ml-auto font-semibold text-marca-600 hover:underline">
          {abierto ? "Ocultar detalle ▲" : "Ver detalle ▼"}
        </button>
      </div>

      {abierto && (
        <div className="mt-3 space-y-2 border-t border-stone-200 pt-3 text-sm dark:border-stone-800">
          <ul className="divide-y divide-stone-200 dark:divide-stone-800">
            {pedido.items.map((item) => (
              <li key={`${item.producto}-${item.perfil}`} className="flex justify-between gap-3 py-2">
                <span>
                  <span className="font-semibold">{item.nombre}</span>
                  <span className="block text-stone-500">
                    {item.cantidad} × {formatearPrecio(item.precioUnitario)} · para {item.perfilNombre}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">{formatearPrecio(item.subtotal)}</span>
              </li>
            ))}
          </ul>
          <p>
            <span className="font-bold">{retiro ? "Retiro en: " : "Enviar a: "}</span>
            {retiro ? pedido.lugarRetiro : pedido.direccionEnvio}
          </p>
        </div>
      )}
    </li>
  );
}

// Administración de pedidos: ver todos, filtrar por estado, avanzar el estado y confirmar pagos.
export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [paginacion, setPaginacion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [estado, setEstado] = useState("");
  const [pagina, setPagina] = useState(1);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    listarPedidosAdmin({ ...(estado && { estado }), page: pagina, limit: 10 })
      .then((datos) => {
        if (!vigente) return;
        setPedidos(datos.pedidos);
        // El backend no manda "hayAnterior / haySiguiente" en los pedidos: se calculan acá
        const p = datos.paginacion;
        setPaginacion({ ...p, hayAnterior: p.pagina > 1, haySiguiente: p.pagina < p.totalPaginas });
      })
      .catch((e) => vigente && toast.error(mensajeDeError(e)))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [estado, pagina, recarga]);

  const recargar = () => setRecarga((n) => n + 1);

  const cambiarEstado = async (pedido, nuevo) => {
    // Cancelar es lo único que no se puede deshacer, por eso pide confirmación
    if (nuevo === "cancelado") {
      const respuesta = await Swal.fire({
        title: `¿Cancelar el pedido ${pedido.codigo}?`,
        text: "Los productos vuelven al stock.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, cancelar",
        cancelButtonText: "No",
        confirmButtonColor: "#cf5c26",
      });
      if (!respuesta.isConfirmed) return;
    }
    try {
      await cambiarEstadoPedido(pedido._id, nuevo);
      toast.success(`Pedido ${pedido.codigo}: ${textoEstado(nuevo, pedido.tipoEntrega)}`);
      recargar();
    } catch (e) {
      toast.warning(mensajeDeError(e));
    }
  };

  const confirmarPago = async (pedido) => {
    const respuesta = await Swal.fire({
      title: `¿Llegó el pago de ${pedido.codigo}?`,
      text: `Se marcará como pagado: ${formatearPrecio(pedido.total)}.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, confirmar",
      cancelButtonText: "No",
      confirmButtonColor: "#16a34a",
    });
    if (!respuesta.isConfirmed) return;
    try {
      await confirmarPagoPedido(pedido._id);
      toast.success("Pago confirmado");
      recargar();
    } catch (e) {
      toast.warning(mensajeDeError(e));
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">
          Estado:
          <select
            value={estado}
            onChange={(e) => {
              setEstado(e.target.value);
              setPagina(1); // al filtrar se vuelve a la primera página
            }}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 capitalize outline-none focus:ring-2 focus:ring-marca-400 dark:border-stone-700 dark:bg-stone-900"
          >
            <option value="">Todos</option>
            {ESTADOS_PEDIDO.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </label>
        {paginacion && <p className="text-sm text-stone-500">{paginacion.total} pedidos</p>}
      </div>

      {cargando ? (
        <Cargando />
      ) : pedidos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 py-12 text-center text-stone-500 dark:border-stone-700">No hay pedidos con ese estado.</p>
      ) : (
        <ul className="space-y-3">
          {pedidos.map((pedido) => (
            <TarjetaPedido key={pedido._id} pedido={pedido} onEstado={cambiarEstado} onPago={confirmarPago} />
          ))}
        </ul>
      )}

      <Paginacion paginacion={paginacion} onCambiar={setPagina} />
    </section>
  );
}

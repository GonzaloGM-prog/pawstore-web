// Etiquetas de color para el estado del pedido y el estado del pago
const COLORES_ESTADO = {
  pendiente: "bg-amber-100 text-amber-800",
  preparando: "bg-blue-100 text-blue-800",
  enviado: "bg-indigo-100 text-indigo-800",
  entregado: "bg-green-100 text-green-800",
  cancelado: "bg-stone-200 text-stone-600",
};

const COLORES_PAGO = {
  pendiente: "bg-amber-100 text-amber-800",
  pagado: "bg-green-100 text-green-800",
};

// El estado "enviado" se muestra como "listo para retirar" si el pedido es con retiro en el local.
// (En la base de datos el estado es el mismo; solo cambia el texto.)
export function textoEstado(estado, tipoEntrega) {
  if (tipoEntrega === "retiro") {
    if (estado === "enviado") return "listo para retirar";
    if (estado === "entregado") return "retirado";
  }
  return estado;
}

export default function EstadoBadge({ valor, tipo = "estado", tipoEntrega = "envio" }) {
  const colores = tipo === "pago" ? COLORES_PAGO : COLORES_ESTADO;
  const texto = tipo === "pago" ? `Pago ${valor}` : textoEstado(valor, tipoEntrega);
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${colores[valor] || "bg-stone-100"}`}>
      {texto}
    </span>
  );
}

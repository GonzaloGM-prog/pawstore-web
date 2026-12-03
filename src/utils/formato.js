// Muestra un número como precio argentino: 12500 -> "$ 12.500"
const formateador = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export const formatearPrecio = (numero) => formateador.format(numero);

// Muestra una fecha de la API como "2 dic 2026, 20:15"
const formateadorFecha = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" });

export const formatearFecha = (fecha) => formateadorFecha.format(new Date(fecha));

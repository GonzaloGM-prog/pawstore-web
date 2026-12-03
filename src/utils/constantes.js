// Mismos valores que usa el backend (modelos Perfil y Producto)
export const TAMANOS = ["pequeño", "mediano", "grande"];
export const ETAPAS = ["cachorro", "adulto", "senior"];

// Sucursal para el retiro en el local (debe coincidir con la del backend)
export const SUCURSAL_RETIRO = "Local PawStore · Av. Belgrano 123, Catamarca";

// Estados de un pedido y a cuáles puede pasar desde cada uno (mismas reglas que el backend)
export const ESTADOS_PEDIDO = ["pendiente", "preparando", "enviado", "entregado", "cancelado"];
export const TRANSICIONES = {
  pendiente: ["preparando", "cancelado"],
  preparando: ["enviado", "cancelado"],
  enviado: ["entregado"],
  entregado: [],
  cancelado: [],
};

export const ORDENES = [
  { valor: "novedad", texto: "Más nuevos" },
  { valor: "precio_asc", texto: "Precio: menor a mayor" },
  { valor: "precio_desc", texto: "Precio: mayor a menor" },
  { valor: "popularidad", texto: "Más populares" },
  { valor: "nombre", texto: "Nombre (A-Z)" },
];

import clienteApi from "./clienteApi";

// Crea el pedido. Se manda SOLO ids y cantidades: el precio lo calcula el servidor.
export const crearPedido = (datos) => clienteApi.post("/pedidos", datos).then((r) => r.data.pedido);

export const listarMisPedidos = () => clienteApi.get("/pedidos/mios").then((r) => r.data.pedidos);
export const obtenerPedido = (id) => clienteApi.get(`/pedidos/${id}`).then((r) => r.data.pedido);
export const cancelarPedido = (id) => clienteApi.patch(`/pedidos/${id}/cancelar`).then((r) => r.data.pedido);

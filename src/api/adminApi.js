import clienteApi from "./clienteApi";

// Llamadas del panel de administración. El backend las acepta solo con token de admin.

// ---- Productos ----
export const crearProducto = (datos) => clienteApi.post("/productos", datos).then((r) => r.data.producto);
export const editarProducto = (id, datos) => clienteApi.put(`/productos/${id}`, datos).then((r) => r.data.producto);
export const desactivarProducto = (id) => clienteApi.delete(`/productos/${id}`).then((r) => r.data);

// ---- Categorías (con todas=true el admin ve también las desactivadas) ----
export const listarCategoriasAdmin = () => clienteApi.get("/categorias", { params: { todas: "true" } }).then((r) => r.data.categorias);
export const crearCategoria = (datos) => clienteApi.post("/categorias", datos).then((r) => r.data.categoria);
export const editarCategoria = (id, datos) => clienteApi.put(`/categorias/${id}`, datos).then((r) => r.data.categoria);
export const desactivarCategoria = (id) => clienteApi.delete(`/categorias/${id}`).then((r) => r.data);

// ---- Pedidos (todos los pedidos de la tienda, con filtro por estado y paginado) ----
export const listarPedidosAdmin = (params) => clienteApi.get("/pedidos", { params }).then((r) => r.data);
export const cambiarEstadoPedido = (id, estado) => clienteApi.patch(`/pedidos/${id}/estado`, { estado }).then((r) => r.data.pedido);
export const confirmarPagoPedido = (id) => clienteApi.patch(`/pedidos/${id}/pago`, { estadoPago: "pagado" }).then((r) => r.data.pedido);

// ---- Usuarios (solo consulta) ----
export const listarUsuarios = () => clienteApi.get("/usuarios").then((r) => r.data.usuarios);

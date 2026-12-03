import clienteApi from "./clienteApi";

// Saca los filtros vacíos para no mandar "?q=&tamano=" a la API
const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, valor]) => valor !== "" && valor != null));

export const listarProductos = (params) => clienteApi.get("/productos", { params: limpiar(params) }).then((r) => r.data);

export const obtenerProducto = (id) => clienteApi.get(`/productos/${id}`).then((r) => r.data.producto);

export const listarCategorias = () => clienteApi.get("/categorias").then((r) => r.data.categorias);

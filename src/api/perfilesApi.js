import clienteApi from "./clienteApi";

// Perfiles (perros) del usuario
export const listarMisPerfiles = () => clienteApi.get("/perfiles").then((r) => r.data.perfiles);
export const crearPerfil = (datos) => clienteApi.post("/perfiles", datos).then((r) => r.data.perfil);
export const editarPerfil = (id, datos) => clienteApi.put(`/perfiles/${id}`, datos).then((r) => r.data.perfil);
export const eliminarPerfil = (id) => clienteApi.delete(`/perfiles/${id}`).then((r) => r.data);

// Lista de deseos (favoritos) de un perfil
export const verLista = (perfilId) => clienteApi.get(`/perfiles/${perfilId}/lista`).then((r) => r.data.lista);
export const agregarALista = (perfilId, productoId) => clienteApi.post(`/perfiles/${perfilId}/lista`, { productoId }).then((r) => r.data);
export const quitarDeLista = (perfilId, productoId) => clienteApi.delete(`/perfiles/${perfilId}/lista/${productoId}`).then((r) => r.data);

// Buscador de razas (TheDogAPI, a través de nuestro backend)
export const buscarRazas = (q) => clienteApi.get("/razas", { params: { q } }).then((r) => r.data.razas);

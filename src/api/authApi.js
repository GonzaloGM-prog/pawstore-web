import clienteApi from "./clienteApi";

// Funciones que hablan con /api/auth. Las páginas no usan Axios directo: llaman a estas.
export const registrarUsuario = (datos) => clienteApi.post("/auth/registro", datos).then((r) => r.data);

export const iniciarSesion = (datos) => clienteApi.post("/auth/login", datos).then((r) => r.data);

export const obtenerMiUsuario = () => clienteApi.get("/auth/me").then((r) => r.data.usuario);

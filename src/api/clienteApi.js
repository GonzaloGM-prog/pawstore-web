import axios from "axios";

// Una única instancia de Axios para toda la app: sabe la URL base de la API
// y agrega solo el token JWT en cada petición.
export const TOKEN_KEY = "pawstore_token";

const clienteApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  timeout: 15000, // Render (plan gratis) puede tardar en "despertar"
});

// Interceptor de pedido: antes de enviar, si hay token guardado, lo adjunta.
// Así no hay que acordarse de ponerlo en cada llamada.
clienteApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default clienteApi;

import { createContext, useContext, useEffect, useState } from "react";
import { TOKEN_KEY } from "../api/clienteApi";
import { iniciarSesion, obtenerMiUsuario, registrarUsuario } from "../api/authApi";

// Un Context es una "caja compartida": cualquier componente puede leer quién está logueado
// sin pasarlo de padre a hijo por props.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  // "cargando" es true mientras verificamos si el token guardado todavía sirve.
  // Sin esto, al recargar la página se vería un instante "no logueado" aunque haya sesión.
  const [cargando, setCargando] = useState(true);

  // Al abrir la app: si hay un token guardado, le preguntamos a la API quién es (GET /auth/me)
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setCargando(false);
      return;
    }
    obtenerMiUsuario()
      .then(setUsuario)
      .catch(() => localStorage.removeItem(TOKEN_KEY)) // token vencido o inválido: se descarta
      .finally(() => setCargando(false));
  }, []);

  // Guarda el token y el usuario que devuelve la API en login y registro
  const guardarSesion = ({ token, usuario }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUsuario(usuario);
    return usuario;
  };

  const login = async (datos) => guardarSesion(await iniciarSesion(datos));
  const registrar = async (datos) => guardarSesion(await registrarUsuario(datos));

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUsuario(null);
  };

  const valor = {
    usuario,
    cargando,
    estaLogueado: Boolean(usuario),
    esAdmin: usuario?.rol === "admin",
    login,
    registrar,
    logout,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// Hook propio: en cualquier componente alcanza con escribir const { usuario } = useAuth()
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return contexto;
}

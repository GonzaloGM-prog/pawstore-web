import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import Cargando from "./Cargando";

// Guardia de rutas. Se usa como "envoltorio" en App.jsx:
//   <Route element={<RutaProtegida />}>  ...rutas que requieren login...  </Route>
// Con soloAdmin también exige rol admin.
export default function RutaProtegida({ soloAdmin = false }) {
  const { estaLogueado, esAdmin, cargando } = useAuth();
  const ubicacion = useLocation();

  // Mientras se verifica el token no decidimos nada (evita redirigir por error al recargar)
  if (cargando) return <Cargando />;

  // Sin sesión: al login, recordando a dónde quería ir para volver después de ingresar
  if (!estaLogueado) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }

  // Con sesión pero sin permiso de admin: al inicio
  if (soloAdmin && !esAdmin) {
    return <Navigate to="/" replace />;
  }

  // Todo bien: se muestra la página hija
  return <Outlet />;
}

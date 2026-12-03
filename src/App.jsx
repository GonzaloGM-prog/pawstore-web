import { Navigate, Route, Routes } from "react-router";
import Layout from "./components/Layout";
import RutaProtegida from "./components/RutaProtegida";
import Inicio from "./pages/Inicio";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminProductos from "./pages/admin/AdminProductos";
import AdminCategorias from "./pages/admin/AdminCategorias";
import AdminPedidos from "./pages/admin/AdminPedidos";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import Checkout from "./pages/Checkout";
import MisPedidos from "./pages/MisPedidos";
import PedidoDetalle from "./pages/PedidoDetalle";
import Carrito from "./pages/Carrito";
import Tienda from "./pages/Tienda";
import ProductoDetalle from "./pages/ProductoDetalle";
import MisPerros from "./pages/MisPerros";
import ListaDeseos from "./pages/ListaDeseos";
import NoEncontrada from "./pages/NoEncontrada";

// Mapa de rutas de la app. Las rutas hijas se dibujan dentro del <Outlet /> del Layout.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Públicas: las puede ver cualquiera, también los visitantes */}
        <Route index element={<Inicio />} />
        <Route path="tienda" element={<Tienda />} />
        {/* Ruta dinámica: el :id cambia según el producto */}
        <Route path="producto/:id" element={<ProductoDetalle />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />

        {/* Requieren sesión iniciada */}
        <Route element={<RutaProtegida />}>
          <Route path="mis-perros" element={<MisPerros />} />
          <Route path="favoritos" element={<ListaDeseos />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="mis-pedidos" element={<MisPedidos />} />
          <Route path="mis-pedidos/:id" element={<PedidoDetalle />} />
        </Route>

        {/* Requieren sesión y rol admin */}
        <Route element={<RutaProtegida soloAdmin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="productos" replace />} />
            <Route path="productos" element={<AdminProductos />} />
            <Route path="categorias" element={<AdminCategorias />} />
            <Route path="pedidos" element={<AdminPedidos />} />
            <Route path="usuarios" element={<AdminUsuarios />} />
          </Route>
        </Route>

        {/* Cualquier otra dirección */}
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

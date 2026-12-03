import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { listarProductos } from "../../api/productosApi";
import { crearProducto, desactivarProducto, editarProducto, listarCategoriasAdmin } from "../../api/adminApi";
import { formatearPrecio } from "../../utils/formato";
import { mensajeDeError } from "../../utils/errores";
import ProductoForm from "../../components/admin/ProductoForm";
import Paginacion from "../../components/Paginacion";
import Cargando from "../../components/Cargando";

// Administración de productos: listar (también los desactivados), crear, editar, desactivar y reactivar.
export default function AdminProductos() {
  const [productos, setProductos] = useState([]);
  const [paginacion, setPaginacion] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [texto, setTexto] = useState(""); // lo que se escribe en el buscador
  const [busqueda, setBusqueda] = useState(""); // la búsqueda aplicada
  const [recarga, setRecarga] = useState(0); // al cambiar, se vuelve a pedir la lista
  // modo: null (solo lista) | "nuevo" | un producto (editando)
  const [modo, setModo] = useState(null);

  useEffect(() => {
    listarCategoriasAdmin().then(setCategorias).catch((e) => toast.error(mensajeDeError(e)));
  }, []);

  // Se pide la lista cada vez que cambia la página, la búsqueda o se fuerza una recarga
  useEffect(() => {
    let vigente = true;
    setCargando(true);
    // incluirInactivos: solo el admin lo recibe; trae también los productos desactivados
    listarProductos({ incluirInactivos: "true", q: busqueda, page: pagina, limit: 10, orden: "novedad" })
      .then((datos) => {
        if (!vigente) return;
        setProductos(datos.productos);
        setPaginacion(datos.paginacion);
      })
      .catch((e) => vigente && toast.error(mensajeDeError(e)))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [pagina, busqueda, recarga]);

  const recargar = () => setRecarga((n) => n + 1);

  const guardar = async (datos) => {
    if (modo === "nuevo") {
      await crearProducto(datos);
      toast.success("Producto creado");
    } else {
      await editarProducto(modo._id, datos);
      toast.success("Producto actualizado");
    }
    setModo(null);
    recargar();
  };

  const desactivar = async (producto) => {
    const respuesta = await Swal.fire({
      title: `¿Desactivar "${producto.nombre}"?`,
      text: "Deja de verse en la tienda, pero los pedidos anteriores no se modifican. Después podés reactivarlo.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, desactivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#cf5c26",
    });
    if (!respuesta.isConfirmed) return;
    try {
      await desactivarProducto(producto._id);
      toast.info("Producto desactivado");
      recargar();
    } catch (e) {
      toast.error(mensajeDeError(e));
    }
  };

  const reactivar = async (producto) => {
    try {
      await editarProducto(producto._id, { activo: true });
      toast.success("Producto reactivado");
      recargar();
    } catch (e) {
      toast.error(mensajeDeError(e));
    }
  };

  const buscar = (e) => {
    e.preventDefault();
    setPagina(1);
    setBusqueda(texto.trim());
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={buscar} className="flex gap-2">
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar producto o marca"
            aria-label="Buscar producto"
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-marca-400 dark:border-stone-700 dark:bg-stone-900"
          />
          <button type="submit" className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">Buscar</button>
        </form>
        {!modo && (
          <button type="button" onClick={() => setModo("nuevo")} className="rounded-xl bg-marca-500 px-4 py-2 text-sm font-bold text-white hover:bg-marca-600">
            ＋ Nuevo producto
          </button>
        )}
      </div>

      {modo && (
        <ProductoForm
          key={modo === "nuevo" ? "nuevo" : modo._id}
          producto={modo === "nuevo" ? null : modo}
          categorias={categorias}
          onGuardar={guardar}
          onCancelar={() => setModo(null)}
        />
      )}

      {cargando ? (
        <Cargando />
      ) : productos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 py-12 text-center text-stone-500 dark:border-stone-700">No hay productos que coincidan.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase text-stone-500 dark:border-stone-800">
              <tr>
                <th className="p-3">Producto</th>
                <th className="p-3">Categoría</th>
                <th className="p-3 text-right">Precio</th>
                <th className="p-3 text-right">Stock</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
              {productos.map((p) => (
                <tr key={p._id} className={p.activo ? "" : "opacity-55"}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white">
                        {p.imagen ? <img src={p.imagen} alt="" className="h-full w-full object-contain" /> : <span className="flex h-full items-center justify-center" aria-hidden="true">🦴</span>}
                      </div>
                      <div>
                        <p className="font-bold">{p.nombre}</p>
                        <p className="text-xs text-stone-500">{p.marca}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">{p.categoria?.nombre}</td>
                  <td className="p-3 text-right font-semibold">{formatearPrecio(p.precio)}</td>
                  <td className={`p-3 text-right font-bold ${p.stock === 0 ? "text-red-600" : p.stock <= 5 ? "text-amber-600" : ""}`}>{p.stock}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.activo ? "bg-green-100 text-green-800" : "bg-stone-200 text-stone-600"}`}>
                      {p.activo ? "Activo" : "Desactivado"}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setModo(p)} className="rounded-lg border border-stone-300 px-3 py-1 font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">Editar</button>
                      {p.activo ? (
                        <button type="button" onClick={() => desactivar(p)} className="rounded-lg border border-red-300 px-3 py-1 font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-stone-800">Desactivar</button>
                      ) : (
                        <button type="button" onClick={() => reactivar(p)} className="rounded-lg bg-marca-500 px-3 py-1 font-semibold text-white hover:bg-marca-600">Reactivar</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Paginacion paginacion={paginacion} onCambiar={setPagina} />
    </section>
  );
}
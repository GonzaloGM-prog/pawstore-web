import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import { listarCategorias, listarProductos } from "../api/productosApi";
import { useAuth } from "../context/AuthContext";
import { usePerfil } from "../context/PerfilContext";
import { ETAPAS, ORDENES, TAMANOS } from "../utils/constantes";
import { mensajeDeError } from "../utils/errores";
import TarjetaProducto from "../components/TarjetaProducto";
import Paginacion from "../components/Paginacion";
import Cargando from "../components/Cargando";

const claseCampo =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm capitalize outline-none focus:ring-2 focus:ring-marca-400 dark:border-stone-700 dark:bg-stone-900";

export default function Tienda() {
  const { estaLogueado } = useAuth();
  const { perfilActivo } = usePerfil();

  // Los filtros viven en la URL (?categoria=...&tamano=...). Ventajas: se puede compartir el link,
  // el botón "atrás" funciona y al recargar la página los filtros siguen puestos.
  const [params, setParams] = useSearchParams();
  const filtros = {
    q: params.get("q") || "",
    categoria: params.get("categoria") || "",
    precioMin: params.get("precioMin") || "",
    precioMax: params.get("precioMax") || "",
    tamano: params.get("tamano") || "",
    etapa: params.get("etapa") || "",
    orden: params.get("orden") || "novedad",
    soloAptos: params.get("soloAptos") === "1",
    page: Number(params.get("page")) || 1,
  };

  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [paginacion, setPaginacion] = useState(null);
  const [cargando, setCargando] = useState(true);
  // Texto y precios se escriben en un "borrador" y se aplican con el botón Buscar (para no pedir a la API en cada tecla)
  const [borrador, setBorrador] = useState({ q: filtros.q, precioMin: filtros.precioMin, precioMax: filtros.precioMax });

  // Cambia uno o varios filtros en la URL. Al filtrar, siempre se vuelve a la página 1.
  const cambiar = (cambios) => {
    const nuevos = new URLSearchParams(params);
    Object.entries({ page: 1, ...cambios }).forEach(([clave, valor]) => {
      if (valor === "" || valor === false || valor == null || (clave === "page" && valor === 1)) nuevos.delete(clave);
      else nuevos.set(clave, valor === true ? "1" : valor);
    });
    setParams(nuevos);
  };

  const limpiar = () => {
    setParams({});
    setBorrador({ q: "", precioMin: "", precioMax: "" });
  };

  // Las categorías se cargan una sola vez, para el desplegable
  useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => {});
  }, []);

  // Cada vez que cambia la URL (o el perro activo) se piden los productos al backend
  const consulta = params.toString();
  const perfilId = perfilActivo?._id;
  useEffect(() => {
    let vigente = true; // evita que una respuesta vieja pise a una más nueva
    setCargando(true);
    listarProductos({
      q: filtros.q,
      categoria: filtros.categoria,
      precioMin: filtros.precioMin,
      precioMax: filtros.precioMax,
      tamano: filtros.tamano,
      etapa: filtros.etapa,
      orden: filtros.orden,
      page: filtros.page,
      limit: 12,
      // filtro "solo aptos": le mandamos al backend el id del perro y él aplica la regla
      compatibleCon: filtros.soloAptos && perfilId ? perfilId : "",
    })
      .then((datos) => {
        if (!vigente) return;
        setProductos(datos.productos);
        setPaginacion(datos.paginacion);
      })
      .catch((error) => vigente && toast.error(mensajeDeError(error)))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consulta, perfilId]);

  const buscar = (e) => {
    e.preventDefault();
    cambiar(borrador);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* ---------- Panel de filtros ---------- */}
      <aside className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
        <h2 className="text-lg font-extrabold">Filtros</h2>

        <form onSubmit={buscar} className="space-y-3">
          <input
            type="search"
            placeholder="Buscar producto o marca"
            value={borrador.q}
            onChange={(e) => setBorrador({ ...borrador, q: e.target.value })}
            className={claseCampo}
            aria-label="Buscar"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              placeholder="Precio mín."
              value={borrador.precioMin}
              onChange={(e) => setBorrador({ ...borrador, precioMin: e.target.value })}
              className={claseCampo}
              aria-label="Precio mínimo"
            />
            <input
              type="number"
              min="0"
              placeholder="Precio máx."
              value={borrador.precioMax}
              onChange={(e) => setBorrador({ ...borrador, precioMax: e.target.value })}
              className={claseCampo}
              aria-label="Precio máximo"
            />
          </div>
          <button type="submit" className="w-full rounded-xl bg-marca-500 py-2 text-sm font-bold text-white hover:bg-marca-600">
            Buscar
          </button>
        </form>

        <select value={filtros.categoria} onChange={(e) => cambiar({ categoria: e.target.value })} className={claseCampo} aria-label="Categoría">
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c._id} value={c._id}>
              {c.nombre} ({c.cantidadProductos})
            </option>
          ))}
        </select>

        <select value={filtros.tamano} onChange={(e) => cambiar({ tamano: e.target.value })} className={claseCampo} aria-label="Tamaño del perro">
          <option value="">Cualquier tamaño</option>
          {TAMANOS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select value={filtros.etapa} onChange={(e) => cambiar({ etapa: e.target.value })} className={claseCampo} aria-label="Etapa de vida">
          <option value="">Cualquier etapa</option>
          {ETAPAS.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        {/* Este filtro solo aparece si hay un perro elegido */}
        {estaLogueado && perfilActivo && (
          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-marca-50 p-3 text-sm font-semibold dark:bg-stone-800">
            <input type="checkbox" checked={filtros.soloAptos} onChange={(e) => cambiar({ soloAptos: e.target.checked })} />
            Solo aptos para {perfilActivo.nombre}
          </label>
        )}

        <button type="button" onClick={limpiar} className="w-full text-sm font-semibold text-stone-500 underline">
          Limpiar filtros
        </button>
      </aside>

      {/* ---------- Resultados ---------- */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold">
            Tienda{" "}
            {paginacion && <span className="text-base font-semibold text-stone-500">({paginacion.total} productos)</span>}
          </h1>
          <select value={filtros.orden} onChange={(e) => cambiar({ orden: e.target.value })} className={`${claseCampo} !w-auto normal-case`} aria-label="Ordenar por">
            {ORDENES.map((o) => (
              <option key={o.valor} value={o.valor}>{o.texto}</option>
            ))}
          </select>
        </div>

        {cargando ? (
          <Cargando texto="Buscando productos..." />
        ) : productos.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 py-16 text-center text-stone-500 dark:border-stone-700">
            No encontramos productos con esos filtros. 🐕
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {productos.map((producto) => (
              <TarjetaProducto key={producto._id} producto={producto} />
            ))}
          </div>
        )}

        <Paginacion paginacion={paginacion} onCambiar={(page) => cambiar({ page })} />
      </section>
    </div>
  );
}

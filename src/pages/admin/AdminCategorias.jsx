import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { crearCategoria, desactivarCategoria, editarCategoria, listarCategoriasAdmin } from "../../api/adminApi";
import { categoriaSchema } from "../../schemas/adminSchemas";
import { mensajeDeError } from "../../utils/errores";
import CampoFormulario from "../../components/CampoFormulario";
import Cargando from "../../components/Cargando";

// Formulario chico para crear o editar una categoría
function CategoriaForm({ categoria, onGuardar, onCancelar }) {
  const [enviando, setEnviando] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categoriaSchema),
    defaultValues: { nombre: categoria?.nombre ?? "", descripcion: categoria?.descripcion ?? "" },
  });

  const alEnviar = async (datos) => {
    setEnviando(true);
    try {
      await onGuardar(datos);
    } catch (e) {
      toast.error(mensajeDeError(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(alEnviar)} noValidate className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
      <h2 className="text-lg font-extrabold">{categoria ? `Editar: ${categoria.nombre}` : "Nueva categoría"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoFormulario label="Nombre" error={errors.nombre} {...register("nombre")} />
        <CampoFormulario label="Descripción" error={errors.descripcion} {...register("descripcion")} />
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancelar} className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">Cancelar</button>
        <button type="submit" disabled={enviando} className="rounded-xl bg-marca-500 px-5 py-2 text-sm font-bold text-white hover:bg-marca-600 disabled:opacity-60">{enviando ? "Guardando..." : "Guardar"}</button>
      </div>
    </form>
  );
}

// Administración de categorías: crear, editar, desactivar y reactivar.
export default function AdminCategorias() {
  const [categorias, setCategorias] = useState(null);
  const [modo, setModo] = useState(null); // null | "nueva" | una categoría (editando)

  const cargar = () =>
    listarCategoriasAdmin()
      .then(setCategorias)
      .catch((e) => toast.error(mensajeDeError(e)));

  useEffect(() => {
    cargar();
  }, []);

  const guardar = async (datos) => {
    if (modo === "nueva") {
      await crearCategoria(datos);
      toast.success("Categoría creada");
    } else {
      await editarCategoria(modo._id, datos);
      toast.success("Categoría actualizada");
    }
    setModo(null);
    cargar();
  };

  const desactivar = async (categoria) => {
    const respuesta = await Swal.fire({
      title: `¿Desactivar "${categoria.nombre}"?`,
      text: "Deja de verse en la tienda. Después podés reactivarla.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, desactivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#cf5c26",
    });
    if (!respuesta.isConfirmed) return;
    try {
      await desactivarCategoria(categoria._id);
      toast.info("Categoría desactivada");
      cargar();
    } catch (e) {
      // El backend no deja desactivar una categoría que todavía tiene productos activos (409)
      toast.warning(mensajeDeError(e));
    }
  };

  const reactivar = async (categoria) => {
    try {
      await editarCategoria(categoria._id, { activa: true });
      toast.success("Categoría reactivada");
      cargar();
    } catch (e) {
      toast.error(mensajeDeError(e));
    }
  };

  if (!categorias) return <Cargando />;

  return (
    <section className="space-y-5">
      <div className="flex justify-end">
        {!modo && (
          <button type="button" onClick={() => setModo("nueva")} className="rounded-xl bg-marca-500 px-4 py-2 text-sm font-bold text-white hover:bg-marca-600">
            ＋ Nueva categoría
          </button>
        )}
      </div>

      {modo && <CategoriaForm key={modo === "nueva" ? "nueva" : modo._id} categoria={modo === "nueva" ? null : modo} onGuardar={guardar} onCancelar={() => setModo(null)} />}

      <ul className="grid gap-3 sm:grid-cols-2">
        {categorias.map((c) => (
          <li key={c._id} className={`rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 ${c.activa ? "" : "opacity-55"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-extrabold">{c.nombre}</p>
                <p className="text-sm text-stone-500">{c.descripcion || "Sin descripción"}</p>
                <p className="mt-1 text-xs font-semibold text-stone-500">{c.cantidadProductos} productos activos</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${c.activa ? "bg-green-100 text-green-800" : "bg-stone-200 text-stone-600"}`}>
                {c.activa ? "Activa" : "Desactivada"}
              </span>
            </div>
            <div className="mt-3 flex gap-2 text-sm">
              <button type="button" onClick={() => setModo(c)} className="rounded-lg border border-stone-300 px-3 py-1 font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">Editar</button>
              {c.activa ? (
                <button type="button" onClick={() => desactivar(c)} className="rounded-lg border border-red-300 px-3 py-1 font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-stone-800">Desactivar</button>
              ) : (
                <button type="button" onClick={() => reactivar(c)} className="rounded-lg bg-marca-500 px-3 py-1 font-semibold text-white hover:bg-marca-600">Reactivar</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

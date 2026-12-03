import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { productoSchema } from "../../schemas/adminSchemas";
import { ETAPAS, TAMANOS } from "../../utils/constantes";
import { mensajeDeError } from "../../utils/errores";
import CampoFormulario from "../CampoFormulario";

const numero = (v) => (v === "" || v == null ? undefined : Number(v));

// Formulario para crear o editar un producto. Si recibe "producto", edita; si no, crea.
export default function ProductoForm({ producto, categorias, onGuardar, onCancelar }) {
  const [enviando, setEnviando] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productoSchema),
    defaultValues: {
      nombre: producto?.nombre ?? "",
      marca: producto?.marca ?? "",
      descripcion: producto?.descripcion ?? "",
      precio: producto?.precio,
      stock: producto?.stock ?? 0,
      imagen: producto?.imagen ?? "",
      categoria: producto?.categoria?._id ?? "",
      tamanos: producto?.tamanos ?? [],
      etapas: producto?.etapas ?? [],
    },
  });

  // Vista previa de la imagen mientras se escribe el link
  const imagen = watch("imagen");

  // Categorías activas, más la que ya tiene el producto (por si fue desactivada)
  const opciones = categorias.filter((c) => c.activa || c._id === producto?.categoria?._id);

  const alEnviar = async (datos) => {
    setEnviando(true);
    try {
      await onGuardar(datos);
    } catch (error) {
      toast.error(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  const claseCaja = "rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-marca-400 dark:border-stone-700 dark:bg-stone-900";

  return (
    <form onSubmit={handleSubmit(alEnviar)} noValidate className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
      <h2 className="text-lg font-extrabold">{producto ? `Editar: ${producto.nombre}` : "Nuevo producto"}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <CampoFormulario label="Nombre" error={errors.nombre} {...register("nombre")} />
        <CampoFormulario label="Marca" error={errors.marca} {...register("marca")} />
        <CampoFormulario label="Precio ($)" type="number" step="any" min="0" error={errors.precio} {...register("precio", { setValueAs: numero })} />
        <CampoFormulario label="Stock (unidades)" type="number" step="1" min="0" error={errors.stock} {...register("stock", { setValueAs: numero })} />
      </div>

      <div>
        <label htmlFor="categoria" className="mb-1 block text-sm font-semibold">Categoría</label>
        <select id="categoria" className={`w-full ${claseCaja} ${errors.categoria ? "border-red-500" : ""}`} {...register("categoria")}>
          <option value="">Elegí una categoría</option>
          {opciones.map((c) => (
            <option key={c._id} value={c._id}>{c.nombre}{c.activa ? "" : " (desactivada)"}</option>
          ))}
        </select>
        {errors.categoria && <p role="alert" className="mt-1 text-sm text-red-600">{errors.categoria.message}</p>}
      </div>

      <div>
        <label htmlFor="descripcion" className="mb-1 block text-sm font-semibold">Descripción</label>
        <textarea id="descripcion" rows={3} className={`w-full ${claseCaja}`} {...register("descripcion")} />
        {errors.descripcion && <p role="alert" className="mt-1 text-sm text-red-600">{errors.descripcion.message}</p>}
      </div>

      {/* Imagen: link o ruta de la carpeta public, con vista previa */}
      <div className="grid items-start gap-4 sm:grid-cols-[1fr_96px]">
        <div>
          <CampoFormulario label="Imagen (link o ruta)" placeholder="https://... o /productos/archivo.jpg" error={errors.imagen} {...register("imagen")} />
          <p className="mt-1 text-xs text-stone-500">Podés pegar el link de una foto de internet, o la ruta de una foto guardada en la carpeta public/productos del sitio.</p>
        </div>
        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl bg-white">
          {imagen ? <img src={imagen} alt="Vista previa" className="h-full w-full object-contain" onError={(e) => (e.currentTarget.style.display = "none")} /> : <span className="text-3xl" aria-hidden="true">🦴</span>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Tamaños aptos <span className="font-normal text-stone-500">(ninguno marcado = todos)</span></legend>
          <div className="flex flex-wrap gap-4">
            {TAMANOS.map((t) => (
              <label key={t} className="flex items-center gap-2 capitalize"><input type="checkbox" value={t} {...register("tamanos")} /> {t}</label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Etapas aptas <span className="font-normal text-stone-500">(ninguna marcada = todas)</span></legend>
          <div className="flex flex-wrap gap-4">
            {ETAPAS.map((t) => (
              <label key={t} className="flex items-center gap-2 capitalize"><input type="checkbox" value={t} {...register("etapas")} /> {t}</label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancelar} className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">Cancelar</button>
        <button type="submit" disabled={enviando} className="rounded-xl bg-marca-500 px-5 py-2 text-sm font-bold text-white hover:bg-marca-600 disabled:opacity-60">
          {enviando ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}
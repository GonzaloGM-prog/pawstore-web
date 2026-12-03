import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { perfilSchema } from "../schemas/perfilSchemas";
import { buscarRazas } from "../api/perfilesApi";
import { ETAPAS, TAMANOS } from "../utils/constantes";
import { mensajeDeError } from "../utils/errores";
import CampoFormulario from "./CampoFormulario";
import CampoSelect from "./CampoSelect";

// Formulario para crear o editar un perro. Si recibe "perfil", edita; si no, crea.
export default function PerfilForm({ perfil, onGuardar, onCancelar }) {
  const [enviando, setEnviando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [razas, setRazas] = useState([]);
  const [buscando, setBuscando] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(perfilSchema),
    defaultValues: {
      nombre: perfil?.nombre ?? "",
      raza: perfil?.raza ?? "",
      tamano: perfil?.tamano ?? "",
      etapa: perfil?.etapa ?? "",
      peso: perfil?.peso ?? undefined,
      foto: perfil?.foto ?? "",
    },
  });

  // Busca razas en TheDogAPI (a través de nuestro backend) para completar el formulario más rápido
  const buscarRaza = async () => {
    if (busqueda.trim().length < 2) return toast.info("Escribí al menos 2 letras.");
    setBuscando(true);
    try {
      const resultado = await buscarRazas(busqueda.trim());
      setRazas(resultado);
      if (resultado.length === 0) toast.info("No encontramos esa raza. Podés escribirla a mano.");
    } catch (error) {
      toast.error(mensajeDeError(error));
    } finally {
      setBuscando(false);
    }
  };

  // Al elegir una raza se completan raza, tamaño sugerido y foto
  const elegirRaza = (raza) => {
    setValue("raza", raza.nombre, { shouldValidate: true });
    if (raza.sugerenciaTamano) setValue("tamano", raza.sugerenciaTamano, { shouldValidate: true });
    if (raza.imagen) setValue("foto", raza.imagen, { shouldValidate: true });
    setRazas([]);
    setBusqueda("");
  };

  const alEnviar = async (datos) => {
    setEnviando(true);
    try {
      // Los campos vacíos opcionales no se mandan (la API usa sus valores por defecto)
      const limpio = { ...datos };
      if (!limpio.raza) delete limpio.raza;
      if (limpio.peso === undefined || Number.isNaN(limpio.peso)) delete limpio.peso;
      await onGuardar(limpio);
    } catch (error) {
      toast.error(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(alEnviar)} noValidate className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
      <h2 className="text-lg font-extrabold">{perfil ? `Editar a ${perfil.nombre}` : "Agregar un perro"}</h2>

      <CampoFormulario label="Nombre" error={errors.nombre} {...register("nombre")} />

      {/* Buscador de razas (API externa) */}
      <div className="rounded-xl bg-marca-50 p-3 dark:bg-stone-800">
        <p className="mb-2 text-sm font-semibold">🔎 Buscá la raza para completar los datos</p>
        <div className="flex gap-2">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                buscarRaza();
              }
            }}
            placeholder="Ej: beagle, labrador..."
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-marca-400 dark:border-stone-700 dark:bg-stone-900"
            aria-label="Buscar raza"
          />
          <button type="button" onClick={buscarRaza} disabled={buscando} className="rounded-xl bg-marca-500 px-4 text-sm font-bold text-white hover:bg-marca-600 disabled:opacity-60">
            {buscando ? "..." : "Buscar"}
          </button>
        </div>
        {razas.length > 0 && (
          <ul className="mt-2 max-h-48 space-y-1 overflow-auto">
            {razas.map((raza) => (
              <li key={raza.id}>
                <button type="button" onClick={() => elegirRaza(raza)} className="w-full rounded-lg bg-white px-3 py-2 text-left text-sm hover:bg-marca-100 dark:bg-stone-900 dark:hover:bg-stone-700">
                  <span className="font-bold">{raza.nombre}</span>
                  {raza.pesoMinKg != null && <span className="text-stone-500"> · {raza.pesoMinKg}-{raza.pesoMaxKg} kg</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <CampoFormulario label="Raza (opcional)" error={errors.raza} {...register("raza")} />
        <CampoFormulario
          label="Peso en kg (opcional)"
          type="number"
          step="0.1"
          error={errors.peso}
          {...register("peso", { setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)) })}
        />
        <CampoSelect label="Tamaño" opciones={TAMANOS} error={errors.tamano} {...register("tamano")} />
        <CampoSelect label="Etapa de vida" opciones={ETAPAS} error={errors.etapa} {...register("etapa")} />
      </div>

      <CampoFormulario label="Foto (link, opcional)" placeholder="https://..." error={errors.foto} {...register("foto")} />

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancelar} className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">
          Cancelar
        </button>
        <button type="submit" disabled={enviando} className="rounded-xl bg-marca-500 px-5 py-2 text-sm font-bold text-white hover:bg-marca-600 disabled:opacity-60">
          {enviando ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}

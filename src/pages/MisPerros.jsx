import { useState } from "react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { usePerfil } from "../context/PerfilContext";
import { mensajeDeError } from "../utils/errores";
import AvatarPerro from "../components/AvatarPerro";
import PerfilForm from "../components/PerfilForm";
import Cargando from "../components/Cargando";

// CRUD de perfiles: ver, crear, editar y eliminar los perros del usuario.
export default function MisPerros() {
  const { perfiles, perfilActivo, cargando, seleccionarPerfil, crearPerfil, editarPerfil, eliminarPerfil } = usePerfil();
  // modo: null (solo lista) | "nuevo" | un perfil (editando)
  const [modo, setModo] = useState(null);

  if (cargando) return <Cargando />;

  const guardar = async (datos) => {
    if (modo === "nuevo") {
      const nuevo = await crearPerfil(datos);
      toast.success(`¡${nuevo.nombre} ya tiene su perfil!`);
    } else {
      await editarPerfil(modo._id, datos);
      toast.success("Perfil actualizado");
    }
    setModo(null);
  };

  const borrar = async (perfil) => {
    // SweetAlert2: ventana de confirmación antes de una acción que no se puede deshacer
    const respuesta = await Swal.fire({
      title: `¿Eliminar a ${perfil.nombre}?`,
      text: "También se borrará su lista de favoritos.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#cf5c26",
    });
    if (!respuesta.isConfirmed) return;
    try {
      await eliminarPerfil(perfil._id);
      toast.info(`${perfil.nombre} fue eliminado`);
    } catch (error) {
      toast.error(mensajeDeError(error));
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Mis perros</h1>
        {!modo && (
          <button type="button" onClick={() => setModo("nuevo")} className="rounded-xl bg-marca-500 px-4 py-2 text-sm font-bold text-white hover:bg-marca-600">
            ＋ Agregar perro
          </button>
        )}
      </div>

      {modo && <PerfilForm key={modo === "nuevo" ? "nuevo" : modo._id} perfil={modo === "nuevo" ? null : modo} onGuardar={guardar} onCancelar={() => setModo(null)} />}

      {perfiles.length === 0 && !modo ? (
        <p className="rounded-2xl border border-dashed border-stone-300 py-16 text-center text-stone-500 dark:border-stone-700">
          Todavía no cargaste a ningún perro. Con su perfil te mostramos solo los productos aptos para él. 🐶
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {perfiles.map((perfil) => {
            const activo = perfil._id === perfilActivo?._id;
            return (
              <li key={perfil._id} className={`rounded-2xl border bg-white p-4 dark:bg-stone-900 ${activo ? "border-marca-500" : "border-stone-200 dark:border-stone-800"}`}>
                <div className="flex items-center gap-3">
                  <AvatarPerro perfil={perfil} tamano="h-14 w-14" />
                  <div>
                    <p className="text-lg font-extrabold">
                      {perfil.nombre} {activo && <span className="ml-1 rounded-full bg-marca-100 px-2 py-0.5 text-xs font-bold text-marca-700">Activo</span>}
                    </p>
                    <p className="text-sm capitalize text-stone-500">
                      {perfil.raza} · {perfil.tamano} · {perfil.etapa}
                      {perfil.peso ? ` · ${perfil.peso} kg` : ""}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                  {!activo && (
                    <button type="button" onClick={() => seleccionarPerfil(perfil._id)} className="rounded-xl bg-marca-500 px-3 py-1.5 text-white hover:bg-marca-600">
                      Usar este perfil
                    </button>
                  )}
                  <button type="button" onClick={() => setModo(perfil)} className="rounded-xl border border-stone-300 px-3 py-1.5 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">
                    Editar
                  </button>
                  <button type="button" onClick={() => borrar(perfil)} className="rounded-xl border border-red-300 px-3 py-1.5 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-stone-800">
                    Eliminar
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

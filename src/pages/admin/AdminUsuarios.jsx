import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { listarUsuarios } from "../../api/adminApi";
import { formatearFecha } from "../../utils/formato";
import { mensajeDeError } from "../../utils/errores";
import Cargando from "../../components/Cargando";

// Usuarios registrados (solo consulta). El único admin es el que crea el script seed:admin.
export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState(null);
  const [texto, setTexto] = useState("");

  useEffect(() => {
    listarUsuarios()
      .then(setUsuarios)
      .catch((e) => toast.error(mensajeDeError(e)));
  }, []);

  if (!usuarios) return <Cargando />;

  // Filtro por nombre o email, hecho en el navegador (son pocos usuarios)
  const buscado = texto.trim().toLowerCase();
  const visibles = usuarios.filter((u) => u.nombre.toLowerCase().includes(buscado) || u.email.toLowerCase().includes(buscado));

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por nombre o email"
          aria-label="Buscar usuario"
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-marca-400 dark:border-stone-700 dark:bg-stone-900"
        />
        <p className="text-sm text-stone-500">{visibles.length} de {usuarios.length} usuarios</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-stone-200 text-xs uppercase text-stone-500 dark:border-stone-800">
            <tr>
              <th className="p-3">Nombre</th>
              <th className="p-3">Email</th>
              <th className="p-3">Rol</th>
              <th className="p-3">Dirección</th>
              <th className="p-3">Registro</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
            {visibles.map((u) => (
              <tr key={u._id}>
                <td className="p-3 font-semibold">{u.nombre}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${u.rol === "admin" ? "bg-marca-100 text-marca-700" : "bg-stone-200 text-stone-700"}`}>{u.rol}</span>
                </td>
                <td className="p-3 text-stone-500">{u.direccion || "—"}</td>
                <td className="p-3 text-stone-500">{formatearFecha(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

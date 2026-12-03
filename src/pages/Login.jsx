import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { loginSchema } from "../schemas/authSchemas";
import { mensajeDeError } from "../utils/errores";
import CampoFormulario from "../components/CampoFormulario";

export default function Login() {
  const { login, estaLogueado } = useAuth();
  const navigate = useNavigate();
  const ubicacion = useLocation();
  const [enviando, setEnviando] = useState(false);

  // Si venía de una ruta protegida, después de ingresar volvemos ahí (ej: el checkout)
  const destino = ubicacion.state?.desde || "/";

  // react-hook-form maneja los campos; zodResolver le dice qué reglas aplicar
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  if (estaLogueado) return <Navigate to={destino} replace />;

  // handleSubmit solo llama a esta función si todos los campos pasaron la validación
  const alEnviar = async (datos) => {
    setEnviando(true);
    try {
      const usuario = await login(datos);
      toast.success(`¡Bienvenido, ${usuario.nombre}!`);
      navigate(destino, { replace: true });
    } catch (error) {
      toast.error(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <h1 className="text-2xl font-extrabold">Ingresar</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">Entrá para comprar y guardar los favoritos de tu perro.</p>

      <form onSubmit={handleSubmit(alEnviar)} noValidate className="space-y-4">
        <CampoFormulario label="Email" type="email" autoComplete="email" error={errors.email} {...register("email")} />
        <CampoFormulario label="Contraseña" type="password" autoComplete="current-password" error={errors.password} {...register("password")} />
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-xl bg-marca-500 py-2.5 font-bold text-white transition hover:bg-marca-600 disabled:opacity-60"
        >
          {enviando ? "Ingresando..." : "Ingresar"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-500 dark:text-stone-400">
        ¿No tenés cuenta?{" "}
        <Link to="/registro" state={ubicacion.state} className="font-bold text-marca-600 hover:underline">
          Creá una
        </Link>
      </p>
    </section>
  );
}

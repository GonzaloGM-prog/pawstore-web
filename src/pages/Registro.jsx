import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { registroSchema } from "../schemas/authSchemas";
import { mensajeDeError } from "../utils/errores";
import CampoFormulario from "../components/CampoFormulario";

export default function Registro() {
  const { registrar, estaLogueado } = useAuth();
  const navigate = useNavigate();
  const ubicacion = useLocation();
  const [enviando, setEnviando] = useState(false);
  const destino = ubicacion.state?.desde || "/";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registroSchema) });

  if (estaLogueado) return <Navigate to={destino} replace />;

  const alEnviar = async (datos) => {
    setEnviando(true);
    try {
      // "confirmar" solo sirve para validar en el navegador: no se envía a la API
      const { confirmar: _confirmar, ...datosParaApi } = datos;
      if (!datosParaApi.direccion) delete datosParaApi.direccion;
      const usuario = await registrar(datosParaApi);
      toast.success(`¡Cuenta creada! Bienvenido, ${usuario.nombre}`);
      navigate(destino, { replace: true });
    } catch (error) {
      toast.error(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <h1 className="text-2xl font-extrabold">Crear cuenta</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">Es gratis y te lleva un minuto.</p>

      <form onSubmit={handleSubmit(alEnviar)} noValidate className="space-y-4">
        <CampoFormulario label="Nombre" autoComplete="name" error={errors.nombre} {...register("nombre")} />
        <CampoFormulario label="Email" type="email" autoComplete="email" error={errors.email} {...register("email")} />
        <CampoFormulario label="Contraseña" type="password" autoComplete="new-password" error={errors.password} {...register("password")} />
        <CampoFormulario label="Repetir contraseña" type="password" autoComplete="new-password" error={errors.confirmar} {...register("confirmar")} />
        <CampoFormulario label="Dirección de envío (opcional)" autoComplete="street-address" error={errors.direccion} {...register("direccion")} />
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-xl bg-marca-500 py-2.5 font-bold text-white transition hover:bg-marca-600 disabled:opacity-60"
        >
          {enviando ? "Creando..." : "Crear cuenta"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-500 dark:text-stone-400">
        ¿Ya tenés cuenta?{" "}
        <Link to="/login" state={ubicacion.state} className="font-bold text-marca-600 hover:underline">
          Ingresá
        </Link>
      </p>
    </section>
  );
}

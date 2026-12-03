import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "./AuthContext";
import * as perfilesApi from "../api/perfilesApi";
import { mensajeDeError } from "../utils/errores";

// Este contexto guarda: los perros del usuario, cuál es el "perfil activo" y la lista de favoritos de ese perro.
// Cualquier página (tienda, favoritos, navbar) puede leerlos con usePerfil().
const PerfilContext = createContext(null);

// El perfil activo se recuerda por usuario, para que siga elegido al recargar la página
const claveActivo = (usuarioId) => `pawstore_perfil_activo_${usuarioId}`;

export function PerfilProvider({ children }) {
  const { usuario } = useAuth();
  const usuarioId = usuario?._id;

  const [perfiles, setPerfiles] = useState([]);
  const [perfilActivoId, setPerfilActivoId] = useState(null);
  const [lista, setLista] = useState([]); // favoritos del perfil activo
  const [cargando, setCargando] = useState(false);

  // 1) Cuando alguien inicia sesión: se cargan sus perros. Si cierra sesión: se limpia todo.
  useEffect(() => {
    if (!usuarioId) {
      setPerfiles([]);
      setPerfilActivoId(null);
      setLista([]);
      return;
    }
    setCargando(true);
    perfilesApi
      .listarMisPerfiles()
      .then((misPerfiles) => {
        setPerfiles(misPerfiles);
        // Se vuelve a elegir el último usado; si no hay, el primero
        const guardado = localStorage.getItem(claveActivo(usuarioId));
        const elegido = misPerfiles.find((p) => p._id === guardado) || misPerfiles[0];
        setPerfilActivoId(elegido?._id ?? null);
      })
      .catch((error) => toast.error(mensajeDeError(error)))
      .finally(() => setCargando(false));
  }, [usuarioId]);

  // 2) Cada vez que cambia el perfil activo: se carga SU lista de favoritos (cada perro tiene la suya)
  useEffect(() => {
    if (!perfilActivoId) {
      setLista([]);
      return;
    }
    perfilesApi
      .verLista(perfilActivoId)
      .then(setLista)
      .catch(() => setLista([]));
  }, [perfilActivoId]);

  const perfilActivo = perfiles.find((p) => p._id === perfilActivoId) || null;

  const seleccionarPerfil = (id) => {
    setPerfilActivoId(id);
    localStorage.setItem(claveActivo(usuarioId), id);
  };

  const recargarLista = async (id = perfilActivoId) => {
    if (id) setLista(await perfilesApi.verLista(id));
  };

  // ---- Perfiles ----
  const crearPerfil = async (datos) => {
    const nuevo = await perfilesApi.crearPerfil(datos);
    setPerfiles((anteriores) => [...anteriores, nuevo]);
    seleccionarPerfil(nuevo._id); // el perro recién creado queda activo
    return nuevo;
  };

  const editarPerfil = async (id, datos) => {
    const editado = await perfilesApi.editarPerfil(id, datos);
    setPerfiles((anteriores) => anteriores.map((p) => (p._id === id ? editado : p)));
    // Si cambió el tamaño o la etapa, la lista puede tener productos que ya no le sirven
    if (id === perfilActivoId) await recargarLista(id);
    return editado;
  };

  const eliminarPerfil = async (id) => {
    await perfilesApi.eliminarPerfil(id);
    const restantes = perfiles.filter((p) => p._id !== id);
    setPerfiles(restantes);
    if (id === perfilActivoId) {
      const siguiente = restantes[0]?._id ?? null;
      setPerfilActivoId(siguiente);
      if (siguiente) localStorage.setItem(claveActivo(usuarioId), siguiente);
      else localStorage.removeItem(claveActivo(usuarioId));
    }
  };

  // ---- Favoritos del perfil activo ----
  const estaEnLista = (productoId) => lista.some((item) => item.producto._id === productoId);

  const agregarAFavoritos = async (producto) => {
    if (!perfilActivo) {
      toast.info("Primero creá o elegí el perfil de tu perro.");
      return;
    }
    try {
      const respuesta = await perfilesApi.agregarALista(perfilActivo._id, producto._id);
      toast.success(respuesta.mensaje);
      await recargarLista();
    } catch (error) {
      // 400 = el backend dice que el producto no es apto para este perro (regla de compatibilidad)
      const estado = error.response?.status;
      const mensaje = mensajeDeError(error);
      if (estado === 400 || estado === 409) toast.warning(mensaje);
      else toast.error(mensaje);
    }
  };

  const quitarDeFavoritos = async (productoId) => {
    try {
      await perfilesApi.quitarDeLista(perfilActivo._id, productoId);
      setLista((anterior) => anterior.filter((item) => item.producto._id !== productoId));
      toast.info("Quitado de favoritos");
    } catch (error) {
      toast.error(mensajeDeError(error));
    }
  };

  const valor = {
    perfiles,
    perfilActivo,
    cargando,
    lista,
    seleccionarPerfil,
    crearPerfil,
    editarPerfil,
    eliminarPerfil,
    estaEnLista,
    agregarAFavoritos,
    quitarDeFavoritos,
  };

  return <PerfilContext.Provider value={valor}>{children}</PerfilContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePerfil() {
  const contexto = useContext(PerfilContext);
  if (!contexto) throw new Error("usePerfil debe usarse dentro de <PerfilProvider>");
  return contexto;
}

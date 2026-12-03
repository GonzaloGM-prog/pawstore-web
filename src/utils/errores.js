// Convierte cualquier error de Axios en un texto para mostrar al usuario.
// La API siempre responde { mensaje, errores? }, así que usamos ese mensaje.
export function mensajeDeError(error) {
  if (error.response?.data?.mensaje) {
    return error.response.data.mensaje;
  }
  if (error.code === "ECONNABORTED") {
    return "El servidor tardó demasiado en responder. Probá de nuevo en unos segundos.";
  }
  if (error.request) {
    return "No se pudo conectar con el servidor. Revisá tu conexión.";
  }
  return "Ocurrió un error inesperado.";
}

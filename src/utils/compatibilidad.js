// MISMA regla que el backend (utils/compatibilidad.js). Acá sirve para AVISAR al usuario enseguida
// (deshabilitar el botón y explicar el motivo). Igual el backend la vuelve a aplicar: es el que decide.
//   - Si el producto no restringe tamaños (lista vacía), sirve para todos.
//   - Si los restringe, el tamaño del perro tiene que estar en la lista. Igual con la etapa.
export function esCompatible(perfil, producto) {
  if (!perfil) return { compatible: true, motivo: "" };

  const tamanos = producto.tamanos || [];
  const etapas = producto.etapas || [];

  if (tamanos.length > 0 && !tamanos.includes(perfil.tamano)) {
    return { compatible: false, motivo: `Solo para perros ${tamanos.join(" o ")}; ${perfil.nombre} es ${perfil.tamano}.` };
  }
  if (etapas.length > 0 && !etapas.includes(perfil.etapa)) {
    return { compatible: false, motivo: `Solo para etapa ${etapas.join(" o ")}; ${perfil.nombre} es ${perfil.etapa}.` };
  }
  return { compatible: true, motivo: "" };
}

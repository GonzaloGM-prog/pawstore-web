// Foto redonda del perro; si no tiene foto (o no carga), muestra un emoji
import { useState } from "react";

export default function AvatarPerro({ perfil, tamano = "h-9 w-9" }) {
  const [falla, setFalla] = useState(false);
  if (perfil?.foto && !falla) {
    return <img src={perfil.foto} alt={perfil.nombre} onError={() => setFalla(true)} className={`${tamano} rounded-full object-cover`} />;
  }
  return (
    <span className={`${tamano} flex items-center justify-center rounded-full bg-marca-100 text-lg dark:bg-stone-800`} aria-hidden="true">
      🐶
    </span>
  );
}

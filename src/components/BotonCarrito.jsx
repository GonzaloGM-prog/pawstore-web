import { usePerfil } from "../context/PerfilContext";
import { useCarrito } from "../context/CarritoContext";
import { esCompatible } from "../utils/compatibilidad";

// "Agregar al carrito". Se deshabilita si el producto está agotado o no es apto para el perro activo.
// Un visitante (sin perro) sí puede agregar: el perro se elige después, al finalizar la compra.
export default function BotonCarrito({ producto }) {
  const { perfilActivo } = usePerfil();
  const { agregar } = useCarrito();

  const agotado = producto.stock === 0;
  const { compatible } = esCompatible(perfilActivo, producto);
  const habilitado = !agotado && compatible;

  let texto = "🛒 Agregar al carrito";
  if (agotado) texto = "Agotado";
  else if (!compatible) texto = `No apto para ${perfilActivo.nombre}`;

  return (
    <button
      type="button"
      disabled={!habilitado}
      onClick={() => agregar(producto, perfilActivo?._id ?? null)}
      className={`w-full rounded-xl px-3 py-2 text-sm font-bold transition ${
        habilitado
          ? "bg-marca-500 text-white hover:bg-marca-600"
          : "cursor-not-allowed bg-stone-200 text-stone-400 dark:bg-stone-800 dark:text-stone-500"
      }`}
    >
      {texto}
    </button>
  );
}

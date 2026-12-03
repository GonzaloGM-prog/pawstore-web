import { z } from "zod";
import { TAMANOS, ETAPAS } from "../utils/constantes";

// Reglas del formulario de perfil (las mismas que valida el backend)
export const perfilSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(40, "El nombre puede tener hasta 40 caracteres"),
  raza: z.string().trim().max(60, "La raza puede tener hasta 60 caracteres").optional(),
  tamano: z.enum(TAMANOS, { errorMap: () => ({ message: "Elegí un tamaño" }) }),
  etapa: z.enum(ETAPAS, { errorMap: () => ({ message: "Elegí una etapa" }) }),
  peso: z
    .number({ invalid_type_error: "El peso debe ser un número" })
    .min(0.1, "El peso debe ser mayor a 0")
    .max(150, "El peso máximo es 150 kg")
    .optional(),
  foto: z.union([z.string().trim().url("La foto debe ser una URL válida").max(500), z.literal("")]).optional(),
});

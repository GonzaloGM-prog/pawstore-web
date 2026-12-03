import { z } from "zod";

// Validaciones del lado del navegador (con Zod). Son las mismas reglas que tiene el backend:
// aquí sirven para avisar rápido al usuario; el backend igual vuelve a validar (nunca se confía solo en el front).
const email = z.string().trim().min(1, "El email es obligatorio").email("El email no tiene un formato válido");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export const registroSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .max(60, "El nombre puede tener hasta 60 caracteres"),
    email,
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(72, "La contraseña puede tener hasta 72 caracteres")
      .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, "La contraseña debe tener al menos una letra y un número"),
    confirmar: z.string().min(1, "Repetí la contraseña"),
    direccion: z.string().trim().max(150, "La dirección puede tener hasta 150 caracteres").optional(),
  })
  // Regla que mira dos campos a la vez: las contraseñas deben coincidir
  .refine((datos) => datos.password === datos.confirmar, {
    message: "Las contraseñas no coinciden",
    path: ["confirmar"],
  });

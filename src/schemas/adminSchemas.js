import { z } from "zod";
import { TAMANOS, ETAPAS } from "../utils/constantes";

// Los checkboxes pueden entregar un texto, una lista o nada: lo dejamos siempre como lista
const aLista = (valor) => (Array.isArray(valor) ? valor : valor ? [valor] : []);

export const productoSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(120, "El nombre puede tener hasta 120 caracteres"),
  marca: z.string().trim().max(60, "La marca puede tener hasta 60 caracteres").optional(),
  descripcion: z.string().trim().max(1000, "La descripción puede tener hasta 1000 caracteres").optional(),
  precio: z
    .number({ required_error: "El precio es obligatorio", invalid_type_error: "El precio debe ser un número" })
    .min(0, "El precio no puede ser negativo")
    .max(100000000, "El precio es demasiado alto"),
  stock: z
    .number({ required_error: "El stock es obligatorio", invalid_type_error: "El stock debe ser un número" })
    .int("El stock debe ser un número entero")
    .min(0, "El stock no puede ser negativo")
    .max(1000000, "El stock es demasiado alto"),
  // La imagen puede ser un link completo o una ruta de la carpeta public del frontend (ej: /productos/cepillo.jpg)
  imagen: z
    .string()
    .trim()
    .max(500, "La imagen puede tener hasta 500 caracteres")
    .refine((valor) => valor === "" || /^https?:\/\/\S+$/.test(valor) || /^\/[\w\-./]+$/.test(valor), {
      message: "Ingresá un link (https://...) o una ruta como /productos/archivo.jpg",
    })
    .optional(),
  categoria: z.string().min(1, "Elegí una categoría"),
  tamanos: z.preprocess(aLista, z.array(z.enum(TAMANOS))),
  etapas: z.preprocess(aLista, z.array(z.enum(ETAPAS))),
});

export const categoriaSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(40, "El nombre puede tener hasta 40 caracteres"),
  descripcion: z.string().trim().max(200, "La descripción puede tener hasta 200 caracteres").optional(),
});

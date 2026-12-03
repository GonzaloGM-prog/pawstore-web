import { z } from "zod";

export const METODOS_PAGO = ["efectivo", "transferencia", "tarjeta"];
export const TIPOS_ENTREGA = ["envio", "retiro"];

export const checkoutSchema = z
  .object({
    tipoEntrega: z.enum(TIPOS_ENTREGA, { errorMap: () => ({ message: "Elegí cómo querés recibir tu pedido" }) }),
    direccionEnvio: z.string().trim().max(150, "La dirección puede tener hasta 150 caracteres").optional(),
    metodoPago: z.enum(METODOS_PAGO, { errorMap: () => ({ message: "Elegí un método de pago" }) }),
    ultimosDigitos: z.string().trim().optional(),
  })
  // Reglas condicionales: dependen de lo que se eligió en otro campo
  .superRefine((datos, ctx) => {
    // La dirección solo se exige si la entrega es con envío
    if (datos.tipoEntrega === "envio" && (datos.direccionEnvio || "").length < 5) {
      ctx.addIssue({ code: "custom", path: ["direccionEnvio"], message: "La dirección debe tener al menos 5 caracteres" });
    }
    // Los 4 dígitos solo se exigen si se paga con tarjeta
    if (datos.metodoPago === "tarjeta" && !/^\d{4}$/.test(datos.ultimosDigitos || "")) {
      ctx.addIssue({ code: "custom", path: ["ultimosDigitos"], message: "Ingresá los últimos 4 dígitos de la tarjeta" });
    }
  });

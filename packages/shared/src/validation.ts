import { z } from "zod";
import { CLIENT_TYPES, PAYMENT_METHODS, PAYMENT_TERMS } from "./types";

export const createClientSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  type: z.enum(CLIENT_TYPES),
  taxId: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  // El limite de credito es un atributo del cliente (cuanto se le puede fiar);
  // la condicion de pago (adelantado/contra_entrega/credito) se elige por pedido, no aca.
  creditLimit: z.number().nonnegative().optional(),
  sellerId: z.string().uuid().optional(),
});
export type CreateClientInput = z.infer<typeof createClientSchema>;

export const createProductSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  unit: z.string().min(1, "La unidad es obligatoria"),
  returnable: z.boolean().default(false),
  referencePrice: z.number().nonnegative().optional(),
  active: z.boolean().default(true),
});
export type CreateProductInput = z.infer<typeof createProductSchema>;

export const orderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
  returnableQty: z.number().int().nonnegative().default(0),
});

export const createOrderSchema = z.object({
  clientId: z.string().uuid(),
  paymentType: z.enum(PAYMENT_TERMS),
  scheduledDate: z.string().date(),
  notes: z.string().optional(),
  items: z.array(orderItemSchema).min(1, "El pedido debe tener al menos un producto"),
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const createRouteSchema = z.object({
  date: z.string().date(),
  driverId: z.string().uuid(),
  zone: z.string().optional(),
  orderIds: z.array(z.string().uuid()).min(1, "La ruta debe tener al menos un pedido"),
});
export type CreateRouteInput = z.infer<typeof createRouteSchema>;

// Body de POST /api/entregas. idempotencyKey se genera en el cliente
// (app movil) para que los reintentos de la cola offline nunca dupliquen la entrega.
export const createDeliverySchema = z.object({
  orderId: z.string().uuid(),
  routeId: z.string().uuid(),
  lat: z.number(),
  lng: z.number(),
  paymentCollected: z.number().nonnegative().default(0),
  paymentMethod: z.enum(PAYMENT_METHODS),
  envasesRetornados: z.number().int().nonnegative().default(0),
  notes: z.string().optional(),
  idempotencyKey: z.string().uuid(),
});
export type CreateDeliveryInput = z.infer<typeof createDeliverySchema>;

export const createPaymentSchema = z.object({
  clientId: z.string().uuid(),
  orderId: z.string().uuid().optional(),
  amount: z.number().positive(),
  method: z.enum(PAYMENT_METHODS),
});
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;

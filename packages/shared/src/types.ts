// Tipos y enums compartidos entre apps/web y apps/mobile.
// Se mantienen en sync a mano con packages/db/prisma/schema.prisma:
// no importamos @prisma/client aqui porque apps/mobile (Expo/React Native)
// no puede empaquetar el cliente de Prisma (es Node-only).

export const ROLES = ["admin", "ventas", "despacho", "cobranza", "repartidor"] as const;
export type RoleName = (typeof ROLES)[number];

export const CLIENT_TYPES = ["empresa", "negocio", "persona"] as const;
export type ClientType = (typeof CLIENT_TYPES)[number];

export const PAYMENT_TERMS = ["adelantado", "contra_entrega", "credito"] as const;
export type PaymentTerms = (typeof PAYMENT_TERMS)[number];

export const ORDER_STATUSES = ["pendiente", "asignado", "en_ruta", "entregado", "cancelado"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["pendiente", "parcial", "pagado"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ROUTE_STATUSES = ["planificada", "en_curso", "finalizada"] as const;
export type RouteStatus = (typeof ROUTE_STATUSES)[number];

export const STOP_STATUSES = ["pendiente", "entregado", "no_entregado"] as const;
export type StopStatus = (typeof STOP_STATUSES)[number];

export const PAYMENT_METHODS = ["efectivo", "transferencia", "credito", "credito_aplicado", "no_aplica"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const STOCK_MOVEMENT_TYPES = [
  "entrada_bodega",
  "salida_camion",
  "entrega",
  "retorno_camion",
  "ajuste",
] as const;
export type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number];

// Forma estandar de respuesta de todas las API routes (Regla No Negociable #2 del blueprint).
export type ApiResponse<T> = { data: T; error?: never } | { data?: never; error: string };

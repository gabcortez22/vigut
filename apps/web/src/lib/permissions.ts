import type { RoleName } from "@vigut/shared";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  roles: RoleName[];
};

export function hasRole(user: CurrentUser, ...roles: RoleName[]) {
  return user.roles.some((r) => roles.includes(r));
}

// Reglas de la Seccion 8 del blueprint: cada modulo declara que roles pueden verlo.
export const MODULE_ROLES = {
  dashboard: ["admin", "ventas", "despacho", "cobranza"],
  clientes: ["admin", "ventas"],
  productos: ["admin", "ventas", "despacho"],
  pedidos: ["admin", "ventas", "despacho"],
  despacho: ["admin", "despacho"],
  stock: ["admin", "despacho"],
  cobranza: ["admin", "cobranza"],
  envases: ["admin", "ventas", "despacho", "cobranza"],
  usuarios: ["admin"],
  auditoria: ["admin"],
} as const satisfies Record<string, RoleName[]>;

export function canAccess(user: CurrentUser, mod: keyof typeof MODULE_ROLES) {
  return hasRole(user, ...MODULE_ROLES[mod]);
}

// Un vendedor solo ve sus propios clientes/pedidos; el resto de roles con
// acceso al modulo ven todo dentro de su ambito (no es "dueño del registro").
export function scopedToOwnClients(user: CurrentUser) {
  return hasRole(user, "ventas") && !hasRole(user, "admin", "despacho", "cobranza");
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Package,
  ClipboardList,
  Truck,
  Boxes,
  Receipt,
  RotateCcw,
  UserCog,
  Droplets,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { canAccess, type CurrentUser } from "@/lib/permissions";

const NAV_ITEMS = [
  { href: "/", label: "Resumen", icon: LayoutDashboard, module: "dashboard" as const },
  { href: "/clientes", label: "Clientes", icon: Users, module: "clientes" as const },
  { href: "/pedidos", label: "Pedidos", icon: ClipboardList, module: "pedidos" as const },
  { href: "/despacho", label: "Despacho", icon: Truck, module: "despacho" as const },
  { href: "/stock", label: "Stock", icon: Boxes, module: "stock" as const },
  { href: "/cobranza", label: "Cobranza", icon: Receipt, module: "cobranza" as const },
  { href: "/envases", label: "Envases", icon: RotateCcw, module: "envases" as const },
  { href: "/productos", label: "Productos", icon: Package, module: "productos" as const },
  { href: "/usuarios", label: "Usuarios", icon: UserCog, module: "usuarios" as const },
  { href: "/auditoria", label: "Auditoría", icon: History, module: "auditoria" as const },
];

export function Sidebar({ user }: { user: CurrentUser }) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((item) => canAccess(user, item.module));

  return (
    <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:flex md:flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
        <Droplets className="h-6 w-6 text-primary" />
        <span className="text-lg font-semibold text-sidebar-foreground">Vigut</span>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

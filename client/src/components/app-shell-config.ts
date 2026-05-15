import type { LucideIcon } from "lucide-react";
import { LayoutGrid, Upload } from "lucide-react";

export type AppShellNavItem = {
  href: "/licitaciones" | "/ingesta";
  label: string;
  icon: LucideIcon;
};

export const APP_SHELL_NAV_ITEMS: AppShellNavItem[] = [
  { href: "/licitaciones", label: "Oportunidades", icon: LayoutGrid },
  { href: "/ingesta", label: "Ingesta", icon: Upload },
];

export type ResolvedAppShellNavItem = AppShellNavItem & {
  active: boolean;
};

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function resolveAppShellNavItems(pathname: string): ResolvedAppShellNavItem[] {
  return APP_SHELL_NAV_ITEMS.map((item) => ({
    ...item,
    active: isActivePath(pathname, item.href),
  }));
}

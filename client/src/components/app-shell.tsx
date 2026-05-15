"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/src/lib/cn";
import { resolveAppShellNavItems } from "@/src/components/app-shell-config";

type AppShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AppShell({ title, subtitle, children }: AppShellProps) {
  const pathname = usePathname();
  const navItems = resolveAppShellNavItems(pathname);

  return (
    <div className="app-shell">
      <aside className="app-shell__sidebar" aria-label="Navegación principal">
        <div className="app-shell__brand">
          <span className="app-shell__brand-mark" aria-hidden="true">
            OB
          </span>
          <div>
            <strong>Omnibid</strong>
            <span>Lectura operativa</span>
          </div>
        </div>
        <nav className="app-shell__nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn("app-shell__nav-link", item.active && "app-shell__nav-link--active")}
                aria-current={item.active ? "page" : undefined}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="app-shell__main">
        <header className="app-shell__header">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </header>
        <div className="app-shell__body">{children}</div>
      </div>
    </div>
  );
}

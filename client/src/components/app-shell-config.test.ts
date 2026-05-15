import { describe, expect, it } from "vitest";

import {
  APP_SHELL_NAV_ITEMS,
  resolveAppShellNavItems,
} from "@/src/components/app-shell-config";

describe("app shell navigation contract", () => {
  it("defines only v1 navigation entries", () => {
    expect(APP_SHELL_NAV_ITEMS.map((item) => item.label)).toEqual([
      "Oportunidades",
      "Ingesta",
    ]);
    expect(APP_SHELL_NAV_ITEMS.map((item) => item.href)).toEqual([
      "/licitaciones",
      "/ingesta",
    ]);
  });

  it("marks licitaciones as active for licitaciones path", () => {
    const resolved = resolveAppShellNavItems("/licitaciones");
    const active = resolved.find((item) => item.active);

    expect(active?.href).toBe("/licitaciones");
  });

  it("marks ingesta as active for nested ingesta path", () => {
    const resolved = resolveAppShellNavItems("/ingesta/historial");
    const active = resolved.find((item) => item.active);

    expect(active?.href).toBe("/ingesta");
  });
});

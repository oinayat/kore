import { afterEach, describe, expect, it } from "vitest";

import type { Config } from "payload";

import { demoMode } from "./demo-mode";

const buildConfig = (): Config =>
  ({
    collections: [
      {
        slug: "pages",
        fields: [],
        access: { read: () => true, create: () => true },
        hooks: {},
      },
      { slug: "users", fields: [], hooks: {} },
    ],
    globals: [
      { slug: "header", fields: [], access: { read: () => true }, hooks: {} },
    ],
  }) as unknown as Config;

const originalEnv = process.env.DEMO_MODE;

afterEach(() => {
  if (originalEnv === undefined) {
    delete process.env.DEMO_MODE;
  } else {
    process.env.DEMO_MODE = originalEnv;
  }
});

describe("demoMode plugin — disabled", () => {
  it("returns the config unchanged when enabled is false", () => {
    const config = buildConfig();

    expect(demoMode({ enabled: false })(config)).toBe(config);
  });
});

describe("demoMode plugin — enabled", () => {
  it("denies create, update and delete access on every collection", () => {
    const result = demoMode({ enabled: true })(buildConfig()) as Config;

    for (const collection of result.collections ?? []) {
      expect(collection.access?.create?.({} as never)).toBe(false);
      expect(collection.access?.update?.({} as never)).toBe(false);
      expect(collection.access?.delete?.({} as never)).toBe(false);
    }
  });

  it("denies update access on every global", () => {
    const result = demoMode({ enabled: true })(buildConfig()) as Config;

    for (const global of result.globals ?? []) {
      expect(global.access?.update?.({} as never)).toBe(false);
    }
  });

  it("leaves existing read access untouched", () => {
    const result = demoMode({ enabled: true })(buildConfig()) as Config;

    expect(result.collections?.[0]?.access?.read?.({} as never)).toBe(true);
    expect(result.globals?.[0]?.access?.read?.({} as never)).toBe(true);
  });

  it("sets lockDocuments: false on every collection", () => {
    const result = demoMode({ enabled: true })(buildConfig()) as Config;

    for (const collection of result.collections ?? []) {
      expect(collection.lockDocuments).toBe(false);
    }
  });

  it("throws from beforeOperation on collection writes (Local API included)", () => {
    const result = demoMode({ enabled: true })(buildConfig()) as Config;
    const pages = result.collections?.[0];
    const beforeOperation = pages?.hooks?.beforeOperation?.[0] as (args: {
      operation: string;
    }) => void;

    for (const operation of ["create", "update", "delete"]) {
      expect(() => beforeOperation({ operation })).toThrow(/demo mode/i);
    }
    // Reads and auth operations are never blocked.
    for (const operation of ["read", "login", "refresh", "forgotPassword"]) {
      expect(() => beforeOperation({ operation })).not.toThrow();
    }
  });

  it("allows only session-style updates on the exempt auth collection", () => {
    const result = demoMode({
      enabled: true,
      allowWritesTo: ["users"],
    })(buildConfig()) as Config;

    const pages = result.collections?.find((c) => c.slug === "pages");
    const users = result.collections?.find((c) => c.slug === "users");
    const pagesHook = pages?.hooks?.beforeOperation?.[0] as (args: {
      operation: string;
    }) => void;
    const usersHook = users?.hooks?.beforeOperation?.[0] as (args: {
      operation: string;
    }) => void;

    // Login/refresh write sessions via `update` — must stay possible.
    expect(() => usersHook({ operation: "update" })).not.toThrow();
    // But account creation and deletion are still blocked at the data layer.
    expect(() => usersHook({ operation: "create" })).toThrow(/demo mode/i);
    expect(() => usersHook({ operation: "delete" })).toThrow(/demo mode/i);
    // Non-exempt collections block everything.
    expect(() => pagesHook({ operation: "update" })).toThrow(/demo mode/i);
  });

  it("throws from beforeOperation on global writes", () => {
    const result = demoMode({ enabled: true })(buildConfig()) as Config;
    const beforeOperation = result.globals?.[0]?.hooks
      ?.beforeOperation?.[0] as (args: { operation: string }) => void;

    for (const operation of ["update", "restoreVersion"]) {
      expect(() => beforeOperation({ operation })).toThrow(/demo mode/i);
    }
    for (const operation of ["read", "countVersions"]) {
      expect(() => beforeOperation({ operation })).not.toThrow();
    }
  });

  it("does not mutate the incoming config", () => {
    const config = buildConfig();
    const originalCreate = config.collections?.[0]?.access?.create;

    demoMode({ enabled: true })(config);

    expect(config.collections?.[0]?.access?.create).toBe(originalCreate);
    expect(config.globals?.[0]?.access?.update).toBeUndefined();
  });
});

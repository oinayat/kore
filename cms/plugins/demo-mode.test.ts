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
      },
      { slug: "users", fields: [] },
    ],
    globals: [{ slug: "header", fields: [], access: { read: () => true } }],
  }) as unknown as Config;

const originalDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE;

afterEach(() => {
  if (originalDemoMode === undefined) {
    delete process.env.NEXT_PUBLIC_DEMO_MODE;
  } else {
    process.env.NEXT_PUBLIC_DEMO_MODE = originalDemoMode;
  }
});

describe("demoMode plugin", () => {
  it("returns the config unchanged when NEXT_PUBLIC_DEMO_MODE is not 'true'", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "false";
    const config = buildConfig();

    expect(demoMode(config)).toBe(config);
  });

  it("returns the config unchanged when NEXT_PUBLIC_DEMO_MODE is unset", () => {
    delete process.env.NEXT_PUBLIC_DEMO_MODE;
    const config = buildConfig();

    expect(demoMode(config)).toBe(config);
  });

  it("denies create, update and delete on every collection", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";
    const result = demoMode(buildConfig()) as Config;

    for (const collection of result.collections ?? []) {
      expect(collection.access?.create?.({} as never)).toBe(false);
      expect(collection.access?.update?.({} as never)).toBe(false);
      expect(collection.access?.delete?.({} as never)).toBe(false);
    }
  });

  it("denies update on every global", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";
    const result = demoMode(buildConfig()) as Config;

    for (const global of result.globals ?? []) {
      expect(global.access?.update?.({} as never)).toBe(false);
    }
  });

  it("leaves an existing read access function untouched", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";
    const result = demoMode(buildConfig()) as Config;

    expect(result.collections?.[0]?.access?.read?.({} as never)).toBe(true);
    expect(result.globals?.[0]?.access?.read?.({} as never)).toBe(true);
  });

  it("does not mutate the incoming config", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";
    const config = buildConfig();

    demoMode(config);

    expect(config.collections?.[0]?.access?.create?.({} as never)).toBe(true);
    expect(config.globals?.[0]?.access?.update).toBeUndefined();
  });
});

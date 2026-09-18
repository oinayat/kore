import { afterEach, describe, expect, it, vi } from "vitest";

import { mutation } from "./action";
import { isDemoMode } from "./flag";

const originalEnv = process.env.DEMO_MODE;

afterEach(() => {
  process.env.DEMO_MODE = originalEnv ?? "false";
  vi.restoreAllMocks();
});

describe("mutation()", () => {
  it("returns a demo result without calling the wrapped fn in demo mode", async () => {
    process.env.DEMO_MODE = "true";
    const fn = vi.fn(async () => "saved");

    const result = await mutation("sign-up", fn)();

    expect(result).toEqual({
      ok: false,
      demo: true,
      error: 'Demo mode: "sign-up" was not saved.',
    });
    expect(fn).not.toHaveBeenCalled();
  });

  it("runs the wrapped fn and returns its data when not in demo mode", async () => {
    process.env.DEMO_MODE = "false";

    const result = await mutation("sign-up", async () => 42)();

    expect(result).toEqual({ ok: true, data: 42 });
    expect(isDemoMode()).toBe(false);
  });

  it("maps thrown errors to a generic failure without leaking internals", async () => {
    process.env.DEMO_MODE = "false";

    const result = await mutation("sign-up", async () => {
      throw new Error("secret internal stack detail");
    })();

    expect(result).toEqual({
      ok: false,
      error: "Something went wrong. Please try again.",
    });
  });

  it("marks wrapped functions for the convention test", async () => {
    const wrapped = mutation("sign-up", async () => undefined);

    expect(wrapped.__koreDemoMutation).toBe("sign-up");
  });

  it("passes arguments through to the wrapped fn", async () => {
    process.env.DEMO_MODE = "false";

    const result = await mutation("double", async (n: number) => n * 2)(21);

    expect(result).toEqual({ ok: true, data: 42 });
  });
});

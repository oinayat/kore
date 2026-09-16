import { NextRequest } from "next/server";
import { afterEach, describe, expect, it } from "vitest";

import { config, proxy } from "./proxy";

const originalDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE;

afterEach(() => {
  if (originalDemoMode === undefined) {
    delete process.env.NEXT_PUBLIC_DEMO_MODE;
  } else {
    process.env.NEXT_PUBLIC_DEMO_MODE = originalDemoMode;
  }
});

const request = (method: string, path = "/api/mux/playback") =>
  new NextRequest(new URL(path, "http://localhost:3000"), { method });

/** `NextResponse.next()` passes the request through to the route. */
const expectPassThrough = (response: Response) => {
  expect(response.status).toBe(200);
  expect(response.headers.get("x-middleware-next")).toBe("1");
};

describe("proxy demo-mode write guard", () => {
  it("allows writes when demo mode is off", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "false";

    expectPassThrough(proxy(request("POST")));
  });

  it("allows writes when demo mode is unset", () => {
    delete process.env.NEXT_PUBLIC_DEMO_MODE;

    expectPassThrough(proxy(request("POST")));
  });

  it("allows read methods in demo mode", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";

    for (const method of ["GET", "HEAD", "OPTIONS"]) {
      expectPassThrough(proxy(request(method)));
    }
  });

  it("blocks write methods in demo mode with a 403 payload", async () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";

    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      const response = proxy(request(method));

      expect(response.status).toBe(403);
      await expect(response.json()).resolves.toEqual({
        error: "Demo mode: write operations are disabled.",
      });
    }
  });

  it("blocks writes on page routes too, so server actions are covered", () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";

    expect(proxy(request("POST", "/checkout")).status).toBe(403);
    expect(proxy(request("POST", "/programmes/fat-loss")).status).toBe(403);
  });
});

describe("proxy matcher", () => {
  // `/api/:path*` uses Next's path syntax, so only the page pattern can be
  // exercised as a plain RegExp — that is the one with the exclusion rules.
  const pagePattern = new RegExp(`^${config.matcher[1]}$`);

  it("covers API routes", () => {
    expect(config.matcher[0]).toBe("/api/:path*");
  });

  it("covers page routes", () => {
    expect(pagePattern.test("/dashboard")).toBe(true);
    expect(pagePattern.test("/programmes/fat-loss")).toBe(true);
    expect(pagePattern.test("/checkout")).toBe(true);
  });

  it("skips Next internals and static files", () => {
    expect(pagePattern.test("/_next/static/chunks/main.js")).toBe(false);
    expect(pagePattern.test("/_next/image")).toBe(false);
    expect(pagePattern.test("/hero.jpg")).toBe(false);
    expect(pagePattern.test("/favicon.ico")).toBe(false);
  });
});

import { NextResponse, type NextRequest } from "next/server";

/**
 * Demo-mode write guard.
 *
 * When NEXT_PUBLIC_DEMO_MODE is "true", every non-read request is rejected with
 * a 403 here, before it ever reaches a route. That covers this app's own route
 * handlers (app/api/**) and Server Actions, which POST to the page URL.
 *
 * Payload's own endpoints are additionally locked at the data layer by the
 * `demoMode` plugin, so the two layers together cover every write path.
 *
 * The seed script uses the Payload Local API in-process and never makes an HTTP
 * request, so `pnpm seed` is unaffected.
 *
 * Note: Next.js 16 renamed the `middleware` file convention to `proxy` — the
 * file must be `proxy.ts` and the export must be named `proxy`.
 */
const READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function proxy(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return NextResponse.next();
  if (READ_METHODS.has(request.method)) return NextResponse.next();

  return NextResponse.json(
    { error: "Demo mode: write operations are disabled." },
    { status: 403 },
  );
}

export const config = {
  matcher: [
    // App route handlers and Payload's mounted API (/api/...).
    "/api/:path*",
    // Every page route, so Server Actions (POST to the page URL) are caught.
    // Excludes Next internals and static files from /public.
    "/((?!_next/|.*\\.[\\w]+$).*)",
  ],
};

"use client";

import { RefreshRouteOnSave as PayloadRefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

/**
 * Server-side Live Preview bridge (Payload's recommended RSC approach).
 *
 * Payload's `RefreshRouteOnSave` listens for the document-level messages the
 * Admin Panel posts into the preview iframe and asks us to refresh the route,
 * which re-runs this Server Component and renders the newly saved draft. We
 * supply the Next.js router refresh; `serverURL` must equal the Admin Panel's
 * origin exactly, or `isDocumentEvent` will ignore the events.
 */
export function RefreshRouteOnSave() {
  const router = useRouter();

  // Stable identity: the hook re-runs its effect whenever `refresh` changes, so
  // a fresh arrow on every render would cause a refresh loop.
  const refresh = useCallback(() => router.refresh(), [router]);

  return (
    <PayloadRefreshRouteOnSave
      refresh={refresh}
      serverURL={process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}
    />
  );
}

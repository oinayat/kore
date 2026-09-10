"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";

/**
 * Shared error boundary for the public site routes.
 *
 * Catches errors thrown while a server component streams its data (e.g. a
 * CMS/DB fetch failure) and shows a clear message with a recovery action
 * instead of the raw Next.js error screen. `reset` re-renders the route
 * segment; a link back home provides a fallback path.
 *
 * The error is also forwarded to Sentry for monitoring. This does not change
 * the recovery UI — it only records the exception.
 */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="container mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">
        We couldn&apos;t load this page
      </h1>
      <p className="mt-4 text-muted-foreground">
        An unexpected error occurred while rendering this page. Please try
        again, or head back to the homepage.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Button type="button" onClick={reset} size="lg">
          Try again
        </Button>
        <ButtonLink href="/" variant="outline" size="lg">
          Go to homepage
        </ButtonLink>
      </div>

      {/* Keep the digest out of the main copy but available for debugging. */}
      {error.digest ? (
        <p className="mt-6 text-xs text-muted-foreground">
          Reference: {error.digest}
        </p>
      ) : null}
    </div>
  );
}

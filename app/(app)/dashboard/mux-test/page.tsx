import type { Metadata } from "next";

import TestVideo from "@/components/test-video";

export const metadata: Metadata = {
  title: "Mux Video Test",
  description: "Test page for Mux video playback integration.",
};

export default function MuxTestPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto w-full max-w-5xl px-6 py-12 sm:px-8 lg:py-16">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Development
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">
            Mux Video Test
          </h1>

          <p className="mt-2 text-muted-foreground">
            Testing Mux Player integration and video playback.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <TestVideo />
        </div>
      </section>
    </main>
  );
}

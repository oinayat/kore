import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading UI for `/programmes`. Mirrors the published programmes page layout
 * (hero badge, display heading, intro copy, then the card grid) so the
 * transition doesn't shift the layout or flash a blank screen.
 */
export default function Loading() {
  return (
    <div className="relative">
      <section className="relative py-22">
        <div className="container mx-auto px-4 md:px-6">
          <Skeleton className="h-9 w-48 rounded-full" />
          <Skeleton className="mt-7 h-16 w-full max-w-2xl" />
          <Skeleton className="mt-3 h-10 w-2/3 max-w-lg" />
          <Skeleton className="mt-7 h-5 w-full max-w-xl" />
        </div>
      </section>

      <section className="relative pb-24 md:pb-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <Skeleton className="h-32 w-full max-w-2xl" />
            <Skeleton className="h-10 w-full max-w-md rounded-full" />
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col overflow-hidden rounded-3xl border border-border/70 bg-card"
              >
                <Skeleton className="aspect-4/3 w-full rounded-none" />
                <div className="flex flex-1 flex-col p-5">
                  <Skeleton className="h-6 w-4/5" />
                  <Skeleton className="mt-3 h-4 w-1/2" />
                  <Skeleton className="mt-4 h-6 w-2/3" />
                  <Skeleton className="mt-6 h-10 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

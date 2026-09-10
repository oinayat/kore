import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading UI for `/programmes`. Mirrors the published programmes list layout
 * (heading, subtitle, card grid) so the transition doesn't shift the layout.
 */
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-16">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-3 h-4 w-2/3 max-w-md" />

      <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col rounded-lg border border-border p-6"
          >
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="mt-3 h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

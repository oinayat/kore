import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading UI for the protected dashboard segment. Mirrors the dashboard
 * welcome + "Your Programmes" grid layout so navigation doesn't shift the
 * layout or flash a blank screen. Also covers the nested
 * `/dashboard/programmes/[slug]` member viewer.
 */
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-12">
      <Skeleton className="h-7 w-64" />

      <Skeleton className="mt-10 h-6 w-40" />

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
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

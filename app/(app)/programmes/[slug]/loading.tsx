import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading UI for `/programmes/[slug]`. Mirrors the programme detail layout
 * (title, price, checkout button, phase/day content) so navigation doesn't
 * shift the layout or flash a blank screen.
 */
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-16">
      <Skeleton className="h-9 w-3/4 max-w-xl" />
      <Skeleton className="mt-3 h-5 w-24" />

      <Skeleton className="mt-6 h-10 w-48 rounded-full" />

      <div className="mt-12 flex flex-col gap-10">
        {Array.from({ length: 2 }).map((_, phase) => (
          <section key={phase}>
            <Skeleton className="h-6 w-1/3 max-w-xs" />
            <div className="mt-4 flex flex-col gap-4">
              <Skeleton className="h-40 w-full rounded-lg" />
              <Skeleton className="h-40 w-full rounded-lg" />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

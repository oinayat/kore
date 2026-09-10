import { Skeleton } from "@/components/ui/skeleton";

/**
 * Route-level loading UI for the public site pages (home, CMS `[slug]` pages).
 *
 * Shows a lightweight skeleton matching the surrounding page shell so
 * navigation doesn't flash a blank screen while server components stream
 * their CMS data. The header/footer (in the parent layout) stay mounted.
 */
export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-16 md:py-24">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-6 h-12 w-3/4 max-w-2xl" />
      <Skeleton className="mt-4 h-5 w-1/2 max-w-xl" />
      <Skeleton className="mt-10 h-72 w-full rounded-3xl" />
    </div>
  );
}

import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading UI for `/programmes/[slug]`. Mirrors the sales-page layout
 * (breadcrumb, eyebrow, title, spec row, purchase card, description/phases)
 * so navigation doesn't shift the layout or flash a blank screen.
 */
export default function Loading() {
  return (
    <div className="relative">
      <section className="relative py-22">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-7 h-5 w-28" />
              <Skeleton className="mt-5 h-14 w-full max-w-xl" />
              <Skeleton className="mt-3 h-14 w-3/4" />
              <Skeleton className="mt-6 h-5 w-full max-w-2xl" />
              <Skeleton className="mt-9 h-16 w-full max-w-xl" />
              <Skeleton className="mt-7 h-7 w-56 rounded-full" />
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-4xl border border-border/70 bg-card">
                <Skeleton className="aspect-4/3 w-full rounded-none" />
                <div className="p-7">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="mt-7 h-11 w-full rounded-4xl" />
                  <Skeleton className="mt-7 h-4 w-3/4" />
                  <Skeleton className="mt-3 h-4 w-2/3" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative pb-24 md:pb-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="mt-5 h-4 w-full" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-3 h-4 w-2/3" />
            </div>

            <div className="lg:col-span-5">
              <Skeleton className="h-8 w-48" />
              <div className="mt-6 flex flex-col gap-3">
                <Skeleton className="h-28 w-full rounded-2xl" />
                <Skeleton className="h-28 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

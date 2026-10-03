import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading UI for `/nutrition/[slug]`. Mirrors the guide detail layout
 * (breadcrumb, pill label, title, summary, wide cover, centred body column) so
 * navigation doesn't shift the layout or flash a blank screen.
 */
export default function Loading() {
  return (
    <div className="relative">
      <section className="relative section-y">
        <div className="container-kore">
          {/* Mirrors PageIntro's left-aligned, display-scale header. */}
          <div className="max-w-4xl">
            <Skeleton className="h-4 w-56" />
            <Skeleton className="mt-7 h-9 w-44 rounded-full" />
            <Skeleton className="mt-7 h-16 w-full" />
            <Skeleton className="mt-2 h-16 w-2/3" />
            <Skeleton className="mt-7 h-5 w-full max-w-xl" />
            <Skeleton className="mt-3 h-5 w-4/5 max-w-xl" />
          </div>
        </div>
      </section>

      <section className="relative pb-4">
        <div className="container-kore">
          <Skeleton className="mx-auto aspect-video w-full max-w-4xl rounded-4xl" />
        </div>
      </section>

      <section className="relative pb-24 md:pb-32">
        <div className="container-kore">
          <div className="mx-auto max-w-3xl">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-3 h-4 w-11/12" />
            <Skeleton className="mt-8 h-4 w-full" />
            <Skeleton className="mt-3 h-4 w-5/6" />
            <Skeleton className="mt-14 h-4 w-40 border-t border-border pt-8" />
          </div>
        </div>
      </section>
    </div>
  );
}

import Link from "next/link";

export default async function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            Transform Your Body.
            <br />
            Transform Your Life.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Expert coaching, custom programmes, and proven results. Start your
            fitness journey with Move Over today.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/programmes"
              className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
            >
              View Programmes
            </Link>
            <Link
              href="/about"
              className="inline-flex h-12 items-center justify-center rounded-md border border-border bg-background px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-3xl font-bold tracking-tight">
            Why Choose Move Over?
          </h2>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            <div className="rounded-lg border border-border p-6 text-center">
              <div className="text-3xl mb-4">🏋️</div>
              <h3 className="text-lg font-semibold">Custom Programmes</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Personalised workout plans designed for your goals, experience
                level, and schedule.
              </p>
            </div>
            <div className="rounded-lg border border-border p-6 text-center">
              <div className="text-3xl mb-4">📹</div>
              <h3 className="text-lg font-semibold">Video Guidance</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Follow along with professional video demonstrations for every
                exercise.
              </p>
            </div>
            <div className="rounded-lg border border-border p-6 text-center">
              <div className="text-3xl mb-4">📈</div>
              <h3 className="text-lg font-semibold">Track Progress</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Monitor your results, stay motivated, and achieve your fitness
                goals faster.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            Ready to Get Started?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Join Move Over and access expert coaching, custom programmes, and a
            community that supports your journey.
          </p>
          <div className="mt-8">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
            >
              Get Started Today
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

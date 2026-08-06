import { notFound } from "next/navigation";
import { getPayload } from "payload";

import config from "@payload-config";
import CheckoutForm from "@/features/billing/components/checkout-form";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Filters a Payload relationship field down to populated documents,
 * discarding raw numeric IDs that were not populated at the requested depth.
 */
function populated<T extends { id: number }>(
  value: (number | T)[] | null | undefined,
): T[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(
    (item): item is T => typeof item === "object" && item !== null,
  );
}

export default async function ProgrammeDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: "programmes",
    // Only show published content on the public site.
    draft: false,
    limit: 1,
    depth: 3,
    where: {
      slug: {
        equals: slug,
      },
    },
  });

  const programme = docs[0];

  if (!programme) {
    notFound();
  }

  const phases = populated(programme.phases);

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">{programme.title}</h1>
      <p className="mt-2 text-muted-foreground">
        {programme.price > 0 ? `$${programme.price.toFixed(2)}` : "Free"}
      </p>

      <div className="mt-6">
        <CheckoutForm programmeId={programme.id} price={programme.price} />
      </div>

      {phases.length === 0 ? (
        <p className="mt-12 text-muted-foreground">
          This programme has no content yet.
        </p>
      ) : (
        <div className="mt-12 flex flex-col gap-10">
          {phases.map((phase) => {
            const days = populated(phase.days);

            return (
              <section key={phase.id}>
                <h2 className="text-xl font-semibold">{phase.title}</h2>
                {days.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    No days added yet.
                  </p>
                ) : (
                  <div className="mt-4 flex flex-col gap-4">
                    {days.map((day) => {
                      const workouts = populated(day.workouts);

                      return (
                        <div
                          key={day.id}
                          className="rounded-lg border border-border p-5"
                        >
                          <h3 className="font-medium">
                            Day {day.dayNumber}: {day.title}
                          </h3>
                          {workouts.length === 0 ? (
                            <p className="mt-2 text-sm text-muted-foreground">
                              No workouts added yet.
                            </p>
                          ) : (
                            <ul className="mt-3 flex flex-col gap-2">
                              {workouts.map((workout) => (
                                <li
                                  key={workout.id}
                                  className="text-sm text-muted-foreground"
                                >
                                  {workout.title}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

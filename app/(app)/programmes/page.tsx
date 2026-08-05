import Link from "next/link";
import { getPayload } from "payload";

import config from "@payload-config";

export const metadata = {
  title: "Programmes",
};

export default async function ProgrammesPage() {
  const payload = await getPayload({ config });

  const { docs: programmes } = await payload.find({
    collection: "programmes",
    // Only show published content on the public site.
    draft: false,
    sort: "title",
    depth: 1,
  });

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Programmes</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Explore our structured fitness programmes designed for every level.
      </p>

      {programmes.length === 0 ? (
        <p className="mt-12 text-muted-foreground">
          No programmes are available yet. Check back soon.
        </p>
      ) : (
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {programmes.map((programme) => (
            <Link
              key={programme.id}
              href={`/programmes/${programme.slug}`}
              className="group flex flex-col rounded-lg border border-border p-6 transition-colors hover:bg-accent"
            >
              <h2 className="text-lg font-semibold group-hover:underline">
                {programme.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {programme.price > 0
                  ? `$${programme.price.toFixed(2)}`
                  : "Free"}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

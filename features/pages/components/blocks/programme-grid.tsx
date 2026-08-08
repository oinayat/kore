import Link from "next/link";

import type { ProgrammeGridBlock } from "@/payload-types";

import Image from "next/image";
import { getPublishedProgrammes } from "../../lib/pages";

type ProgrammeGridProps = {
  block: ProgrammeGridBlock;
};

/** A grid of programmes pulled live from the `programmes` collection. */
export default async function ProgrammeGrid({ block }: ProgrammeGridProps) {
  const programmes = await getPublishedProgrammes(block.limit ?? undefined);

  if (programmes.length === 0) {
    return null;
  }

  return (
    <section className="container mx-auto px-4 py-16">
      {block.heading && (
        <h2 className="text-3xl font-bold tracking-tight">{block.heading}</h2>
      )}
      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {programmes.map((programme) => {
          const cover =
            typeof programme.coverImage === "object"
              ? programme.coverImage
              : null;
          return (
            <Link
              key={programme.id}
              href={`/programmes/${programme.slug}`}
              className="group flex flex-col rounded-lg border border-border p-6 transition-colors hover:bg-accent"
            >
              {cover?.url && (
                <Image
                  src={cover.url}
                  alt={cover.alt}
                  className="mb-4 h-48 w-full rounded-md object-cover"
                />
              )}
              <h3 className="text-lg font-semibold group-hover:underline">
                {programme.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {programme.price > 0
                  ? `$${programme.price.toFixed(2)}`
                  : "Free"}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

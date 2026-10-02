import Image from "next/image";
import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import type { NutritionGuideGridBlock } from "@/payload-types";

import { getPublishedNutritionGuides } from "../../lib/pages";

type NutritionGuideGridProps = {
  block: NutritionGuideGridBlock;
};

/** A grid of nutrition guides pulled live from the `nutrition-guides` collection. */
export default async function NutritionGuideGrid({
  block,
}: NutritionGuideGridProps) {
  const guides = await getPublishedNutritionGuides({
    limit: block.limit ?? undefined,
    featuredOnly: block.featuredOnly ?? false,
  });

  if (guides.length === 0) {
    return null;
  }

  return (
    <Section>
      {block.heading && (
        <h2 className="text-3xl font-bold tracking-tight">{block.heading}</h2>
      )}
      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {guides.map((guide) => {
          const cover =
            typeof guide.coverImage === "object" ? guide.coverImage : null;
          return (
            <Link
              key={guide.id}
              href={`/nutrition/${guide.slug}`}
              className="group block"
            >
              <Card className="h-full">
                {cover?.url && (
                  <Image
                    src={cover.url}
                    alt={cover.alt}
                    width={768}
                    height={512}
                    className="h-48 w-full rounded-md object-cover"
                  />
                )}
                <CardHeader>
                  <CardTitle className="text-lg font-semibold group-hover:underline">
                    {guide.title}
                  </CardTitle>
                  {guide.summary && (
                    <CardDescription className="line-clamp-2">
                      {guide.summary}
                    </CardDescription>
                  )}
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { HeroBlock } from "@/payload-types";

import { resolveHref } from "../../lib/pages";

type HeroProps = {
  block: HeroBlock;
};

/**
 * Full-width hero with optional background image and a call-to-action link.
 */
export default async function Hero({ block }: HeroProps) {
  const href = await resolveHref(block.link);
  const media =
    typeof block.backgroundImage === "object" ? block.backgroundImage : null;

  return (
    <section className="relative overflow-hidden">
      {media?.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={media.url}
          alt={media.alt}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div
        className={cn(
          "container relative mx-auto px-4 py-24 text-center md:py-32",
          media?.url && "text-primary-foreground",
        )}
      >
        <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
          {block.heading}
        </h1>
        {block.subtitle && (
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            {block.subtitle}
          </p>
        )}
        {href && block.link?.label && (
          <div className="mt-10 flex justify-center">
            <Link href={href} className={buttonVariants({ size: "lg" })}>
              {block.link.label}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

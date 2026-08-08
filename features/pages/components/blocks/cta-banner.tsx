import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { CTABannerBlock } from "@/payload-types";

import { resolveHref } from "../../lib/pages";

type CTABannerProps = {
  block: CTABannerBlock;
};

/** A full-width call-to-action banner with a heading and action link. */
export default async function CTABanner({ block }: CTABannerProps) {
  const href = await resolveHref(block.link);

  return (
    <section className="border-t border-border py-24">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold tracking-tight">{block.heading}</h2>
        {block.description && (
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            {block.description}
          </p>
        )}
        {href && block.link?.label && (
          <div className="mt-8">
            <Link href={href} className={buttonVariants({ size: "lg" })}>
              {block.link.label}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

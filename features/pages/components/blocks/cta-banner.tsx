import { Reveal } from "@/components/reveal";
import { ArrowButtonLink } from "@/components/ui/arrow-button-link";
import { accentWord } from "@/lib/accent-word";
import type { CTABannerBlock } from "@/payload-types";

import { resolveHref } from "../../lib/pages";

type CTABannerProps = {
  block: CTABannerBlock;
};

/**
 * Full-width call-to-action banner with a heading, description, and a single
 * action link. Matches the Kore brand CTA design: a primary (volt) card with
 * a decorative brand mark, eyebrow badge, and arrow action link. Content stays
 * admin-driven via the CTABannerBlock fields.
 */
export default async function CTABanner({ block }: CTABannerProps) {
  const href = await resolveHref(block.link);

  return (
    <section className="px-5 pb-24 md:px-8 md:pb-32">
      <div className="container-kore">
        <Reveal>
          <div className="relative overflow-hidden rounded-4xl bg-primary px-6 py-20 text-primary-foreground md:px-16 md:py-28">
            {/* Decorative brand mark */}
            <div
              className="pointer-events-none absolute -top-24 -right-10 select-none font-black uppercase leading-none text-primary-foreground/6 md:text-[22rem]"
              aria-hidden="true"
            >
              K
            </div>
            <div
              className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-primary-foreground/10 blur-[80px]"
              aria-hidden="true"
            />

            <div className="relative max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.24em] text-primary-foreground/70">
                <span
                  className="size-1.5 animate-pulse rounded-full bg-primary-foreground"
                  aria-hidden="true"
                />
                14-day free trial · No credit card
              </div>

              <Reveal delay={90}>
                <h2 className="mt-7 text-[clamp(2.8rem,7vw,5.5rem)] font-black uppercase leading-[0.9] tracking-[-0.02em]">
                  {accentWord(block.heading, block.accentWord)}
                </h2>
              </Reveal>

              {block.description && (
                <Reveal delay={180}>
                  <p className="mt-6 max-w-xl text-lg font-medium text-primary-foreground/70">
                    {block.description}
                  </p>
                </Reveal>
              )}

              {href && block.link?.label && (
                <Reveal delay={270}>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <ArrowButtonLink
                      variant="secondary"
                      href={href}
                      className="p-6 pr-6!"
                    >
                      {block.link.label}
                    </ArrowButtonLink>
                  </div>
                </Reveal>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

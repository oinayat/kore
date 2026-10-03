import { PageAtmosphere } from "@/components/page-atmosphere";
import { PageIntro } from "@/components/page-intro";
import { Reveal } from "@/components/reveal";
import { ArrowButtonLink } from "@/components/ui/arrow-button-link";
import type { PageHeaderBlock } from "@/payload-types";

import { resolveHref } from "../../lib/pages";

type PageHeaderProps = {
  block: PageHeaderBlock;
};

/**
 * Interior page header — the non-home counterpart to the landing `Hero`.
 *
 * Renders `PageIntro`'s left-aligned display language (breadcrumb, pill label,
 * display heading, lead, optional CTA) and shares it with the code-driven
 * detail routes (`/nutrition/[slug]`), so CMS pages and hand-built pages read
 * identically. Content stays admin-driven; the breadcrumb is derived from the
 * page heading rather than stored, and an unresolvable CTA is dropped rather
 * than rendered as a dead anchor.
 */
export default async function PageHeader({ block }: PageHeaderProps) {
  const href = await resolveHref(block.link);

  const breadcrumb =
    block.showBreadcrumb === false
      ? null
      : [{ label: "Home", href: "/" }, { label: block.heading }];

  return (
    <section className="relative">
      <PageAtmosphere />

      <div className="container-kore relative section-y">
        <PageIntro
          breadcrumb={breadcrumb}
          eyebrow={block.eyebrow}
          heading={block.heading}
          accent={block.accentWord}
          lead={block.lead}
        >
          {href && block.link?.label && (
            <Reveal delay={210}>
              <div className="mt-9 flex justify-start">
                <ArrowButtonLink href={href} className="p-6 pr-6!">
                  {block.link.label}
                </ArrowButtonLink>
              </div>
            </Reveal>
          )}
        </PageIntro>
      </div>
    </section>
  );
}

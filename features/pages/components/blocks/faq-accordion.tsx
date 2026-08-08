import { RichText } from "@payloadcms/richtext-lexical/react";

import type { FaqAccordionBlock } from "@/payload-types";

import { getPublishedFaqs } from "../../lib/pages";

type FaqAccordionProps = {
  block: FaqAccordionBlock;
};

/**
 * A collapsible FAQ section built on semantic `<details>`/`<summary>`
 * elements (no JavaScript required) using data from the `faqs` collection.
 */
export default async function FaqAccordion({ block }: FaqAccordionProps) {
  const faqs = await getPublishedFaqs();

  if (faqs.length === 0) {
    return null;
  }

  return (
    <section className="container mx-auto px-4 py-16">
      {block.heading && (
        <h2 className="text-center text-3xl font-bold tracking-tight">
          {block.heading}
        </h2>
      )}
      <div className="mx-auto mt-10 max-w-3xl divide-y divide-border rounded-lg border border-border">
        {faqs.map((faq) => (
          <details key={faq.id} className="group px-6 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium">
              {faq.question}
              <span className="text-muted-foreground transition-transform duration-200 group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="prose prose-muted mt-3">
              <RichText data={faq.answer} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

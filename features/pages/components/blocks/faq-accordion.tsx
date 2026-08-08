import { RichText } from "@payloadcms/richtext-lexical/react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FaqAccordionBlock } from "@/payload-types";

import { getPublishedFaqs } from "../../lib/pages";

type FaqAccordionProps = {
  block: FaqAccordionBlock;
};

/**
 * A collapsible FAQ section built on the shadcn/ui `Accordion` component
 * (Base UI under the hood) for accessible show/hide behaviour. Data is
 * pulled live from the `faqs` collection.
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
      <div className="mx-auto mt-10 max-w-3xl">
        <Accordion className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={faq.id ?? index}
              value={String(faq.id ?? index)}
            >
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent>
                {faq.answer ? (
                  <RichText data={faq.answer} />
                ) : (
                  <p className="text-muted-foreground">Answer coming soon.</p>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

"use client";

import { PlusIcon } from "@phosphor-icons/react/ssr";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { useState, type ReactNode } from "react";

import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";
import type { Faq } from "@/payload-types";

type FaqAccordionClientProps = {
  faqs: Faq[];
  eyebrow?: string | null;
  heading?: string | null;
  accent?: string | null;
  supportHref?: string | null;
  supportLabel?: string | null;
};

/**
 * Splits a heading at the accent word, placing the accent on its own line
 * in italic `text-primary`. Deliberately diverges from the shared
 * `accentWord()` inline-highlight helper to match the reference FAQ heading,
 * where the accent word sits on its own line and is italicised.
 */
function accentHeading(text: string, accent?: string | null): ReactNode {
  if (text && accent) {
    const idx = text.toLowerCase().indexOf(accent.toLowerCase());
    if (idx !== -1) {
      const before = text.slice(0, idx).trimEnd();
      const matched = text.slice(idx, idx + accent.length);
      const after = text.slice(idx + accent.length);
      return (
        <>
          {before}
          <br />
          <span className="italic text-primary">{matched}</span>
          {after}
        </>
      );
    }
  }

  return text;
}

/**
 * Single-open FAQ accordion owned by `FaqAccordion` (the server block
 * renderer). Holds the open-item state, the rotating plus-icon badge, the
 * grid-rows expand animation, and the staggered reveal. Data comes in as
 * plain serializable props (rich text JSON passes straight through).
 */
export function FaqAccordionClient({
  faqs,
  eyebrow = "Questions",
  heading,
  accent,
  supportHref,
  supportLabel,
}: FaqAccordionClientProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-24 border-t border-border py-24 md:py-32"
    >
      <div className="mx-auto max-w-225 px-5 md:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          {eyebrow && <div className="eyebrow justify-center">{eyebrow}</div>}
          {heading && (
            <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.6rem)] font-black uppercase leading-[0.95] tracking-tight">
              {accentHeading(heading, accent)}
            </h2>
          )}
        </Reveal>

        <div className="mt-14 space-y-3">
          {faqs.map((faq, i) => {
            const open = openIndex === i;
            const panelId = `faq-panel-${faq.id ?? i}`;

            return (
              <Reveal key={faq.id ?? i} delay={i * 60}>
                <div
                  className={cn(
                    "overflow-hidden rounded-2xl border transition-colors duration-300",
                    open
                      ? "border-primary/40 bg-surface-elevated"
                      : "border-border bg-surface/60",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(open ? null : i)}
                    className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left md:px-7"
                  >
                    <span className="font-heading text-base font-bold tracking-tight md:text-lg">
                      {faq.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-300",
                        open
                          ? "rotate-45 border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      <PlusIcon className="size-4" />
                    </span>
                  </button>

                  <div
                    id={panelId}
                    className={cn(
                      "grid transition-all duration-400 ease-out",
                      open
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="px-6 pb-6 leading-relaxed text-muted-foreground md:px-7">
                        {faq.answer ? (
                          <RichText data={faq.answer} />
                        ) : (
                          "Answer coming soon."
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {supportHref && supportLabel && (
          <Reveal delay={120}>
            <p className="mt-10 text-center text-sm text-muted-foreground">
              Still have questions?{" "}
              <a
                href={supportHref}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {supportLabel}
              </a>{" "}
              — we reply within the hour, 7 days a week.
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}

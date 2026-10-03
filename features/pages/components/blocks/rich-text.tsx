import { RichText as LexicalRichText } from "@payloadcms/richtext-lexical/react";

import { Prose } from "@/components/prose";
import { Section } from "@/components/ui/section";
import type { RichTextBox } from "@/payload-types";

type RichTextProps = {
  block: RichTextBox;
};

/**
 * A rich text content block rendered with the site's long-form typography
 * (`components/prose.tsx`). The prose column caps itself at a reading measure
 * inside the shared section width.
 */
export default function RichText({ block }: RichTextProps) {
  return (
    <Section>
      <Prose className="mx-auto max-w-3xl">
        <LexicalRichText data={block.content} />
      </Prose>
    </Section>
  );
}

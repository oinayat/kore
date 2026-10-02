import { RichText as LexicalRichText } from "@payloadcms/richtext-lexical/react";

import { Section } from "@/components/ui/section";
import type { RichTextBox } from "@/payload-types";

type RichTextProps = {
  block: RichTextBox;
};

/**
 * A rich text content block rendered with prose typography. The prose column
 * caps itself at a reading measure inside the shared section width.
 */
export default function RichText({ block }: RichTextProps) {
  return (
    <Section>
      <div className="prose prose-muted mx-auto max-w-3xl">
        <LexicalRichText data={block.content} />
      </div>
    </Section>
  );
}

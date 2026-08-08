import { RichText as LexicalRichText } from "@payloadcms/richtext-lexical/react";

import type { RichTextBox } from "@/payload-types";

type RichTextProps = {
  block: RichTextBox;
};

/** A rich text content block rendered with prose typography. */
export default function RichText({ block }: RichTextProps) {
  return (
    <section className="container mx-auto px-4 py-16">
      <div className="prose prose-muted mx-auto max-w-3xl">
        <LexicalRichText data={block.content} />
      </div>
    </section>
  );
}

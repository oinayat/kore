import { RichText } from "@payloadcms/richtext-lexical/react";

import { Prose } from "@/components/prose";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/utils";
import type { ImageWithTextBlock } from "@/payload-types";

type ImageWithTextProps = {
  block: ImageWithTextBlock;
};

/**
 * Two-column layout pairing an image with a heading and rich text body.
 */
export default function ImageWithText({ block }: ImageWithTextProps) {
  const media = typeof block.image === "object" ? block.image : null;
  // Default to image on the right; uncheck to place it on the left.
  const imageOnRight = block.imageOnRight !== false;

  return (
    <Section>
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          {block.heading && (
            <h2 className="text-3xl font-bold tracking-tight">
              {block.heading}
            </h2>
          )}
          {block.content && (
            <Prose className="mt-4">
              <RichText data={block.content} />
            </Prose>
          )}
        </div>
        {media?.url && (
          <div className={cn(!imageOnRight && "md:order-first")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={media.url}
              alt={media.alt}
              className="h-72 w-full rounded-lg object-cover"
            />
          </div>
        )}
      </div>
    </Section>
  );
}

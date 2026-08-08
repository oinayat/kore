import type { Block } from "payload";

/**
 * Two-column layout pairing an image with a heading and rich text body.
 * The image can be positioned on either side.
 */
export const ImageWithText: Block = {
  slug: "imageWithText",
  interfaceName: "ImageWithTextBlock",
  fields: [
    {
      name: "heading",
      type: "text",
    },
    {
      name: "content",
      type: "richText",
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "imageOnRight",
      type: "checkbox",
      label: "Image on the right",
      defaultValue: true,
      admin: {
        description: "Uncheck to place the image on the left instead.",
      },
    },
  ],
};

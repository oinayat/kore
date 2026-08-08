import type { Block } from "payload";

/**
 * A contact / booking enquiry form block.
 * Submissions are stored in the `enquiries` collection.
 * The optional `programme` field pre-selects a programme of interest so the
 * form can be placed on a specific programme's page or a standalone contact page.
 */
export const ContactForm: Block = {
  slug: "contactForm",
  interfaceName: "ContactFormBlock",
  fields: [
    {
      name: "heading",
      type: "text",
      admin: {
        description: 'Form heading, e.g. "Book a free consultation".',
      },
    },
    {
      name: "subtext",
      type: "textarea",
      admin: {
        description: "Short paragraph shown above the form fields.",
      },
    },
    {
      name: "showProgrammeField",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          'Show an optional "Interested in a programme?" dropdown on the form.',
      },
    },
    {
      name: "submitLabel",
      type: "text",
      admin: {
        description: 'Submit button label. Defaults to "Send message".',
      },
    },
    {
      name: "successMessage",
      type: "textarea",
      admin: {
        description:
          'Message shown after successful submission. Defaults to "Thank you — we\'ll be in touch soon."',
      },
    },
  ],
};

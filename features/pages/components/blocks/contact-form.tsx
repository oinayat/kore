import type { ContactFormBlock } from "@/payload-types";

import { getPublishedProgrammes } from "../../lib/pages";
import { ContactFormClient } from "./contact-form-client";

type ContactFormProps = {
  block: ContactFormBlock;
};

/**
 * A contact / booking enquiry form. Submissions are stored in the `enquiries`
 * collection by `submitEnquiryAction`.
 *
 * The optional programme dropdown is CMS data, so it is read here on the server
 * and handed to the client as plain `{ id, title }` props — a `"use client"`
 * component cannot import Payload. The query only runs when the admin enabled
 * `showProgrammeField`, so a form without the dropdown costs nothing.
 *
 * Mirrors `faq-accordion.tsx`: this server component owns the data, and
 * `ContactFormClient` owns the form state, validation and interaction.
 */
export default async function ContactForm({ block }: ContactFormProps) {
  const programmes =
    block.showProgrammeField === true
      ? (await getPublishedProgrammes()).map((programme) => ({
          id: programme.id,
          title: programme.title,
        }))
      : [];

  return <ContactFormClient block={block} programmes={programmes} />;
}

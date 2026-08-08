import { z } from "zod";

/**
 * Enquiry (booking/contact) form schema.
 *
 * Follows the same Zod v4 conventions as `lib/auth/schemas.ts`:
 * - `z.email()` top-level for email validation with the `{ error }` option
 * - `.trim()` on all string fields
 * - `{ error: "..." }` for all validation messages (not the deprecated
 *   Zod v3 string-message parameter)
 */
export const enquirySchema = z.object({
  name: z
    .string({ error: "Name is required." })
    .trim()
    .min(1, { error: "Name is required." }),
  email: z
    .email({ error: "Please enter a valid email address." })
    .trim()
    .toLowerCase(),
  phone: z.string().trim().optional(),
  message: z
    .string({ error: "Message is required." })
    .trim()
    .min(1, { error: "Message is required." }),
});

export type EnquiryValues = z.input<typeof enquirySchema>;
export type EnquiryOutput = z.output<typeof enquirySchema>;

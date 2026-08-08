"use server";

import { getPayload } from "payload";
import config from "@payload-config";

import { enquirySchema } from "@/features/enquiries/schemas";

export type EnquiryActionState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
  success?: boolean;
};

/**
 * Validates and persists a contact/booking enquiry.
 * Public — no auth required. `enquiries.create` access is public,
 * so no overrideAccess is needed here (unlike signup's role restriction).
 */
export async function submitEnquiryAction(
  _prevState: EnquiryActionState,
  formData: FormData,
): Promise<EnquiryActionState> {
  const parsed = enquirySchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const payload = await getPayload({ config });

    await payload.create({
      collection: "enquiries",
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        message: parsed.data.message,
        status: "new",
      },
    });
  } catch {
    return {
      message: "Something went wrong. Please try again.",
    };
  }

  return { success: true };
}

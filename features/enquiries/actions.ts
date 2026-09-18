"use server";

import { getPayload } from "payload";
import config from "@payload-config";

import { enquirySchema } from "@/features/enquiries/schemas";
import { mutation } from "@/lib/demo/action";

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

  // The persist runs through the `mutation()` demo chokepoint: in demo mode
  // the enquiry is validated fully (so the flow feels real) but nothing is
  // written — anywhere, including Payload (also locked by the demoMode
  // plugin) or Resend.
  const result = await mutation("enquiry", async () => {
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
  })();

  if (!result.ok) {
    return { message: result.error };
  }

  return { success: true };
}

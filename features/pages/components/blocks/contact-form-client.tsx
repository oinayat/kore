"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircleIcon } from "@phosphor-icons/react/ssr";
import { useActionState } from "react";
import { useForm } from "react-hook-form";

import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";
import { Textarea } from "@/components/ui/textarea";
import { SectionHeading } from "@/features/pages/components/section-heading";
import {
  submitEnquiryAction,
  type EnquiryActionState,
} from "@/features/enquiries/actions";
import {
  enquirySchema,
  type EnquiryValues,
} from "@/features/enquiries/schemas";
import type { ContactFormBlock } from "@/payload-types";

type ContactFormClientProps = {
  block: ContactFormBlock;
  /**
   * Published programmes for the optional interest dropdown, fetched and shaped
   * by the server block renderer. Empty when `showProgrammeField` is off.
   */
  programmes: { id: number; title: string }[];
};

const initialState: EnquiryActionState = {};

/**
 * Client half of the enquiry form, owned by `contact-form.tsx` (the server
 * block renderer). Holds the React Hook Form state, Zod validation and the
 * Server Action dispatch; data arrives as plain serializable props.
 *
 * The interest dropdown is a native `<select>` styled with the `Input`
 * primitive's tokens: it needs no extra UI dependency and submits reliably
 * inside a Server Action form.
 */
export function ContactFormClient({
  block,
  programmes,
}: ContactFormClientProps) {
  const [state, formAction, pending] = useActionState(
    submitEnquiryAction,
    initialState,
  );

  const {
    register,
    formState: { errors },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
      interestedIn: "",
    },
  });

  if (state.success) {
    return (
      <Section>
        <Reveal className="mx-auto max-w-2xl">
          <div className="flex flex-col items-center rounded-3xl border border-border bg-surface px-8 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-primary">
              <CheckCircleIcon
                weight="fill"
                className="size-7 text-primary-foreground"
                aria-hidden="true"
              />
            </span>
            <p className="mt-6 text-xl font-semibold text-foreground">
              {block.successMessage ?? "Thank you — we'll be in touch soon."}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              We reply to enquiries within 1-2 business days.
            </p>
          </div>
        </Reveal>
      </Section>
    );
  }

  const showProgrammeField =
    block.showProgrammeField === true && programmes.length > 0;

  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Heading column — the same sticky-intro shape as `outcomes`. */}
        <SectionHeading
          heading={block.heading}
          align="left"
          className="lg:col-span-5"
        >
          {block.subtext && (
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              {block.subtext}
            </p>
          )}
        </SectionHeading>

        {/* Form card */}
        <Reveal delay={90} className="lg:col-span-7">
          <form
            action={formAction}
            className="flex flex-col gap-5 rounded-3xl border border-border/70 bg-card p-7 md:p-9"
            noValidate
          >
            <Field>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={[errors.name]} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                <FieldError errors={[errors.email]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="phone">Phone (optional)</FieldLabel>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  aria-invalid={!!errors.phone}
                  {...register("phone")}
                />
                <FieldError errors={[errors.phone]} />
              </Field>
            </div>

            {showProgrammeField && (
              <Field>
                <FieldLabel htmlFor="interestedIn">
                  Interested in a programme?
                </FieldLabel>
                <select
                  id="interestedIn"
                  aria-invalid={!!errors.interestedIn}
                  className="h-9 w-full min-w-0 rounded-4xl border border-input bg-input/30 px-3 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
                  {...register("interestedIn")}
                >
                  <option value="">Not sure yet</option>
                  {programmes.map((programme) => (
                    <option key={programme.id} value={programme.id}>
                      {programme.title}
                    </option>
                  ))}
                </select>
                <FieldError errors={[errors.interestedIn]} />
              </Field>
            )}

            <Field>
              <FieldLabel htmlFor="message">Message</FieldLabel>
              <Textarea
                id="message"
                rows={5}
                placeholder="Tell us about your goals…"
                aria-invalid={!!errors.message}
                {...register("message")}
              />
              <FieldError errors={[errors.message]} />
            </Field>

            {state.message && !pending && (
              <p role="alert" className="text-xs text-destructive">
                {state.message}
              </p>
            )}

            <Button
              type="submit"
              disabled={pending}
              size="lg"
              className="w-full"
            >
              {pending ? "Sending…" : (block.submitLabel ?? "Send message")}
            </Button>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}

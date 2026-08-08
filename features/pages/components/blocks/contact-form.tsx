"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  submitEnquiryAction,
  type EnquiryActionState,
} from "@/features/enquiries/actions";
import {
  enquirySchema,
  type EnquiryValues,
} from "@/features/enquiries/schemas";
import type { ContactFormBlock } from "@/payload-types";

type ContactFormProps = {
  block: ContactFormBlock;
};

const initialState: EnquiryActionState = {};

export function ContactForm({ block }: ContactFormProps) {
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
    },
  });

  if (state.success) {
    return (
      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-xl rounded-lg border p-8 text-center">
          <p className="text-lg font-medium">
            {block.successMessage ?? "Thank you — we'll be in touch soon."}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-xl">
        {block.heading && (
          <h2 className="text-3xl font-bold tracking-tight">{block.heading}</h2>
        )}
        {block.subtext && (
          <p className="mt-4 text-muted-foreground">{block.subtext}</p>
        )}

        <form
          action={formAction}
          className="mt-8 flex flex-col gap-5"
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

          <Field>
            <FieldLabel htmlFor="message">Message</FieldLabel>
            <textarea
              id="message"
              rows={5}
              aria-invalid={!!errors.message}
              className="border-input placeholder:text-muted-foreground focus-visible:ring-ring/50 flex w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
              {...register("message")}
            />
            <FieldError errors={[errors.message]} />
          </Field>

          {state.message && !pending && (
            <p role="alert" className="text-xs text-destructive">
              {state.message}
            </p>
          )}

          <Button type="submit" disabled={pending} size="lg" className="w-full">
            {pending ? "Sending…" : (block.submitLabel ?? "Send message")}
          </Button>
        </form>
      </div>
    </section>
  );
}

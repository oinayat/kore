import { z } from "zod";

/**
 * Login form schema.
 * Uses Zod v4 top-level email format.
 */
export const loginSchema = z.object({
  email: z
    .email({ error: "Please enter a valid email address." })
    .trim()
    .toLowerCase(),
  password: z.string({ error: "Password is required." }).min(1),
});

export type LoginValues = z.input<typeof loginSchema>;
export type LoginOutput = z.output<typeof loginSchema>;

/**
 * Signup form schema.
 *
 * Password policy:
 * - at least 8 characters
 * - contains at least one letter
 * - contains at least one number
 */
export const signupSchema = z
  .object({
    name: z
      .string({ error: "Name is required." })
      .trim()
      .min(2, { error: "Name must be at least 2 characters long." }),
    email: z
      .email({ error: "Please enter a valid email address." })
      .trim()
      .toLowerCase(),
    password: z
      .string({ error: "Password is required." })
      .min(8, { error: "Password must be at least 8 characters long." })
      .regex(/[a-zA-Z]/, {
        error: "Password must contain at least one letter.",
      })
      .regex(/[0-9]/, { error: "Password must contain at least one number." }),
    confirmPassword: z.string({ error: "Please confirm your password." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type SignupValues = z.input<typeof signupSchema>;
export type SignupOutput = z.output<typeof signupSchema>;

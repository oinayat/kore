import { describe, expect, it } from "vitest";

import { loginSchema, signupSchema } from "./schemas";

describe("loginSchema", () => {
  it("accepts a valid email and password", () => {
    expect(
      loginSchema.safeParse({ email: "Coach@Example.com", password: "secret" })
        .success,
    ).toBe(true);
  });

  it("lowercases the email", () => {
    const result = loginSchema.parse({
      email: "Coach@Example.com",
      password: "secret",
    });
    expect(result.email).toBe("coach@example.com");
  });

  it("rejects an email with surrounding whitespace before trimming", () => {
    // `.email()` validates before `.trim()`, so padded emails are rejected.
    expect(
      loginSchema.safeParse({
        email: "  coach@example.com  ",
        password: "secret",
      }).success,
    ).toBe(false);
  });

  it("rejects an invalid email address", () => {
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "secret" })
        .success,
    ).toBe(false);
  });

  it("rejects an empty password", () => {
    expect(
      loginSchema.safeParse({ email: "coach@example.com", password: "" })
        .success,
    ).toBe(false);
  });
});

describe("signupSchema", () => {
  it("accepts valid signup data", () => {
    expect(
      signupSchema.safeParse({
        name: "Ada",
        email: "ada@example.com",
        password: "abc12345",
        confirmPassword: "abc12345",
      }).success,
    ).toBe(true);
  });

  it.each([
    ["name is too short", { name: "A" }],
    ["email is invalid", { email: "nope" }],
    [
      "password is too short",
      { password: "abc1234", confirmPassword: "abc1234" },
    ],
    [
      "password has no letter",
      { password: "12345678", confirmPassword: "12345678" },
    ],
    [
      "password has no number",
      { password: "abcdefgh", confirmPassword: "abcdefgh" },
    ],
  ])("rejects when %s", (_label, overrides) => {
    const result = signupSchema.safeParse({
      name: "Ada",
      email: "ada@example.com",
      password: "abc12345",
      confirmPassword: "abc12345",
      ...overrides,
    });
    expect(result.success).toBe(false);
  });

  it("rejects when the passwords do not match", () => {
    const result = signupSchema.safeParse({
      name: "Ada",
      email: "ada@example.com",
      password: "abc12345",
      confirmPassword: "different",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some((i) => i.path[0] === "confirmPassword"),
      ).toBe(true);
    }
  });

  it("trims the name and lowercases the email", () => {
    const result = signupSchema.parse({
      name: "  Ada  ",
      email: "Ada@Example.com",
      password: "abc12345",
      confirmPassword: "abc12345",
    });
    expect(result.name).toBe("Ada");
    expect(result.email).toBe("ada@example.com");
  });
});

import { afterEach, describe, expect, it } from "vitest";

import {
  generatePreviewPath,
  isSafePreviewPath,
  pagePathForSlug,
} from "./preview";

describe("pagePathForSlug", () => {
  it("serves the home page at the site root", () => {
    expect(pagePathForSlug("home")).toBe("/");
  });

  it("prefixes every other slug with a slash", () => {
    expect(pagePathForSlug("about")).toBe("/about");
    expect(pagePathForSlug("privacy-policy")).toBe("/privacy-policy");
  });
});

describe("generatePreviewPath", () => {
  const originalSecret = process.env.PREVIEW_SECRET;

  afterEach(() => {
    process.env.PREVIEW_SECRET = originalSecret;
  });

  it("returns null when the document has no slug yet (hides the button)", () => {
    expect(generatePreviewPath({ slug: null })).toBeNull();
    expect(generatePreviewPath({ slug: undefined })).toBeNull();
    expect(generatePreviewPath({ slug: "" })).toBeNull();
  });

  it("points at the preview route with the page path and secret", () => {
    process.env.PREVIEW_SECRET = "s3cret";

    const url = generatePreviewPath({ slug: "about" });
    expect(url).not.toBeNull();

    const parsed = new URL(url as string, "http://localhost");
    expect(parsed.pathname).toBe("/api/preview");
    expect(parsed.searchParams.get("path")).toBe("/about");
    expect(parsed.searchParams.get("previewSecret")).toBe("s3cret");
  });

  it("maps the home slug to the root path", () => {
    process.env.PREVIEW_SECRET = "s3cret";

    const url = generatePreviewPath({ slug: "home" });
    const parsed = new URL(url as string, "http://localhost");
    expect(parsed.searchParams.get("path")).toBe("/");
  });

  it("emits an empty secret when PREVIEW_SECRET is unset (route fails closed)", () => {
    delete process.env.PREVIEW_SECRET;

    const url = generatePreviewPath({ slug: "about" });
    const parsed = new URL(url as string, "http://localhost");
    expect(parsed.searchParams.get("previewSecret")).toBe("");
  });
});

describe("isSafePreviewPath", () => {
  it.each(["/", "/about", "/programmes/12-week-strength-builder"])(
    "accepts the relative path %s",
    (path) => {
      expect(isSafePreviewPath(path)).toBe(true);
    },
  );

  it.each([
    "https://evil.com",
    "http://evil.com/about",
    "//evil.com",
    "about",
    "",
  ])("rejects the unsafe path %s", (path) => {
    expect(isSafePreviewPath(path)).toBe(false);
  });
});

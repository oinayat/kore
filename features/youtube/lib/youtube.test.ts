import { describe, expect, it } from "vitest";

import { parseYouTubeId } from "./youtube";

describe("parseYouTubeId", () => {
  const id = "dQw4w9WgXcQ";

  it.each([
    `https://www.youtube.com/watch?v=${id}`,
    `https://www.youtube.com/watch?si=abc&v=${id}`,
    `https://youtube.com/watch?v=${id}&t=42s`,
    `https://youtu.be/${id}`,
    `https://youtu.be/${id}?si=xyz`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube.com/embed/${id}`,
    `https://www.youtube.com/live/${id}`,
    `https://www.youtube.com/v/${id}`,
    `https://www.youtube.com/e/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
    `http://youtu.be/${id}`,
    `  https://youtu.be/${id}  `,
    id,
  ])("accepts %s", (input) => {
    expect(parseYouTubeId(input)).toBe(id);
  });

  it.each([
    "",
    "not a url",
    "https://www.youtube.com/",
    "https://vimeo.com/123456789",
    "https://www.youtube.com/watch?v=short",
  ])("rejects %s", (input) => {
    expect(parseYouTubeId(input)).toBeNull();
  });

  it("accepts null/undefined input", () => {
    expect(parseYouTubeId(null)).toBeNull();
    expect(parseYouTubeId(undefined)).toBeNull();
  });
});

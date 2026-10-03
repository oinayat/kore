import { describe, expect, it } from "vitest";

import {
  bulletList,
  heading,
  paragraph,
  richText,
  richTextDoc,
} from "./rich-text";

describe("richText seed helper", () => {
  it("builds a single-paragraph doc from a bare string", () => {
    const doc = richText("Hello");

    expect(doc.root.children).toHaveLength(1);
    expect(doc.root.children[0].type).toBe("paragraph");
  });

  it("builds one paragraph per item from an array", () => {
    const doc = richText(["a", "b", "c"]);

    expect(doc.root.children.map((child) => child.type)).toEqual([
      "paragraph",
      "paragraph",
      "paragraph",
    ]);
  });

  it("emits a heading block with the requested tag", () => {
    expect(heading("Title", "h3")).toMatchObject({
      type: "heading",
      tag: "h3",
    });
  });

  it("emits a bullet list with one numbered listitem per entry", () => {
    const list = bulletList(["one", "two"]);

    expect(list).toMatchObject({ type: "list", listType: "bullet", tag: "ul" });
    expect(list.children).toHaveLength(2);
    expect(list.children[0]).toMatchObject({ type: "listitem", value: 1 });
    expect(list.children[1]).toMatchObject({ type: "listitem", value: 2 });
  });

  it("composes mixed blocks in authored order", () => {
    const doc = richTextDoc([heading("H"), paragraph("p"), bulletList(["x"])]);

    expect(doc.root.children.map((child) => child.type)).toEqual([
      "heading",
      "paragraph",
      "list",
    ]);
  });
});

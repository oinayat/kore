/**
 * Builds a minimal valid Lexical editor state (the shape Payload's richText
 * field expects) from plain-text content.
 *
 * `as const` is required on literal string fields (type/format/direction/mode)
 * — without it, TypeScript widens them to `string` when building a plain
 * object literal with no contextual type, which fails Payload's generated
 * type (root.format expects a specific literal union, not `string`).
 *
 * `richText` covers the common paragraph-only case; `heading`/`bulletList` and
 * `richTextDoc` exist for long-form content (legal pages) that needs structure
 * the admin editor already supports.
 */

const textNode = (text: string) => ({
  type: "text" as const,
  format: 0,
  style: "",
  mode: "normal" as const,
  detail: 0,
  version: 1,
  text,
});

/** A single paragraph block. */
export function paragraph(text: string) {
  return {
    type: "paragraph" as const,
    format: "" as const,
    indent: 0,
    version: 1,
    direction: "ltr" as const,
    children: [textNode(text)],
  };
}

/** A heading block — for long-form content such as legal pages. */
export function heading(text: string, tag: "h2" | "h3" | "h4" = "h2") {
  return {
    type: "heading" as const,
    tag,
    format: "" as const,
    indent: 0,
    version: 1,
    direction: "ltr" as const,
    children: [textNode(text)],
  };
}

/** A bulleted list block. */
export function bulletList(items: string[]) {
  return {
    type: "list" as const,
    listType: "bullet" as const,
    tag: "ul" as const,
    start: 1,
    format: "" as const,
    indent: 0,
    version: 1,
    direction: "ltr" as const,
    children: items.map((text, index) => ({
      type: "listitem" as const,
      value: index + 1,
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: [textNode(text)],
    })),
  };
}

type LexicalBlock =
  | ReturnType<typeof paragraph>
  | ReturnType<typeof heading>
  | ReturnType<typeof bulletList>;

/** Composes a richText doc from a mixed sequence of blocks. */
export function richTextDoc(blocks: LexicalBlock[]) {
  return {
    root: {
      type: "root" as const,
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: blocks,
    },
  };
}

/** Builds a richText doc from one or more plain-text paragraphs. */
export function richText(paragraphs: string | string[]) {
  const paras = Array.isArray(paragraphs) ? paragraphs : [paragraphs];

  return richTextDoc(paras.map(paragraph));
}

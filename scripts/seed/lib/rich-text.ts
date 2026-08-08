/**
 * Builds a minimal valid Lexical editor state (the shape Payload's richText
 * field expects) from one or more plain-text paragraphs.
 *
 * `as const` is required on literal string fields (type/format/direction/mode)
 * — without it, TypeScript widens them to `string` when building a plain
 * object literal with no contextual type, which fails Payload's generated
 * type (root.format expects a specific literal union, not `string`).
 */
export function richText(paragraphs: string | string[]) {
  const paras = Array.isArray(paragraphs) ? paragraphs : [paragraphs];

  return {
    root: {
      type: "root" as const,
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: paras.map((text) => ({
        type: "paragraph" as const,
        format: "" as const,
        indent: 0,
        version: 1,
        direction: "ltr" as const,
        children: [
          {
            type: "text" as const,
            format: 0,
            style: "",
            mode: "normal" as const,
            detail: 0,
            version: 1,
            text,
          },
        ],
      })),
    },
  };
}

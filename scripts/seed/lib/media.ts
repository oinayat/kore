import type { Payload } from "payload";
import sharp from "sharp";

/** Generates a solid-colour placeholder PNG in-memory — no external assets. */
async function placeholderImageBuffer(
  width: number,
  height: number,
  color: string,
): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 3, background: color },
  })
    .png()
    .toBuffer();
}

export async function createMediaImage(
  payload: Payload,
  options: {
    filename: string;
    alt: string;
    width?: number;
    height?: number;
    color?: string;
  },
) {
  const {
    filename,
    alt,
    width = 1200,
    height = 800,
    color = "#c2410c",
  } = options;
  const buffer = await placeholderImageBuffer(width, height, color);

  return payload.create({
    collection: "media",
    data: { alt },
    file: {
      data: buffer,
      mimetype: "image/png",
      name: filename,
      size: buffer.length,
    },
  });
}

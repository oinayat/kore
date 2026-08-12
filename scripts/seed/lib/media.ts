import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Payload } from "payload";
import sharp from "sharp";

/**
 * Generates a solid-colour placeholder PNG in-memory.
 *
 * Used for seed assets where we don't have a real source image.
 */
async function placeholderImageBuffer(
  width: number,
  height: number,
  color: string,
): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: color,
    },
  })
    .png()
    .toBuffer();
}

export async function createMediaImage(
  payload: Payload,
  options: {
    filename: string;
    alt: string;
    sourcePath?: string;
    width?: number;
    height?: number;
    color?: string;
  },
) {
  const {
    filename,
    alt,
    sourcePath,
    width = 1200,
    height = 800,
    color = "#c2410c",
  } = options;

  const buffer = sourcePath
    ? await readFile(path.resolve(sourcePath))
    : await placeholderImageBuffer(width, height, color);

  const metadata = await sharp(buffer).metadata();

  return payload.create({
    collection: "media",
    data: { alt },
    file: {
      data: buffer,
      mimetype:
        metadata.format === "jpeg"
          ? "image/jpeg"
          : metadata.format === "webp"
            ? "image/webp"
            : "image/png",
      name: filename,
      size: buffer.length,
    },
  });
}

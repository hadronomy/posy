import "server-only"
import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

import { type Width, widths } from "@/page/images"
import type { ImageRef } from "@/page/schema"

import { env } from "./env"
import { writeWhole } from "./files"

const uploads = () => path.join(env().POSY_DATA_DIR, "media")

/** A photo of a phone is smaller. */
export const uploadLimit = 25 * 1024 * 1024

export class NotAPicture extends Error {}

const formats = new Set(["jpeg", "png", "webp"])

/** Keeps a picture in each width. The new files have no camera data and no location. */
export async function store(content: Buffer): Promise<ImageRef> {
  const hash = createHash("sha256").update(content).digest("hex").slice(0, 32)
  const source = sharp(content, { limitInputPixels: 60_000_000 }).autoOrient()
  // The header says what the file is, so no other format reaches its decoder.
  const { format } = await source.metadata().catch(() => ({ format: "unknown" }))
  if (!formats.has(format)) throw new NotAPicture("The file is not a picture.")
  try {
    for (const width of widths) {
      const file = await source.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
      await writeWhole(path.join(uploads(), `${hash}-${width}.webp`), file)
    }
  } catch (cause) {
    throw new NotAPicture("The picture is damaged.", { cause })
  }
  return `media/${hash}`
}

const uploadName = /^[a-f0-9]{32}-(640|1280|2400)\.webp$/

export async function upload(name: string): Promise<Buffer | null> {
  if (!uploadName.test(name)) return null
  return readFile(path.join(uploads(), name)).catch(() => null)
}

export function read(ref: ImageRef, width: Width): Promise<Buffer> {
  const [library, name] = ref.split("/") as ["art" | "media", string]
  const directory = library === "art" ? path.join(process.cwd(), "public", "art") : uploads()
  return readFile(path.join(directory, `${name}-${width}.webp`))
}

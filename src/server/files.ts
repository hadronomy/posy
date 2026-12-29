import "server-only"
import { randomUUID } from "node:crypto"
import { mkdir, rename, writeFile } from "node:fs/promises"
import path from "node:path"

/** Writes the whole file or nothing, so a reader never gets half of it. */
export async function writeWhole(file: string, content: string | Buffer) {
  await mkdir(path.dirname(file), { recursive: true })
  const partial = `${file}.${randomUUID()}.partial`
  await writeFile(partial, content, { flush: true })
  await rename(partial, file)
}

export const isMissing = (cause: unknown) => cause instanceof Error && "code" in cause && cause.code === "ENOENT"

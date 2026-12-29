import "server-only"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import { Page } from "@/page/schema"

import { env } from "./env"
import { isMissing, writeWhole } from "./files"

/**
 * Each publish is a new file, and the last one is the page. To go back to an older page, delete the files after it.
 */
export interface Published {
  readonly version: string
  readonly page: Page
}

const directory = () => path.join(env().POSY_DATA_DIR, "pages")

async function latest(): Promise<string | undefined> {
  try {
    const files = await readdir(directory())
    return files
      .filter((file) => file.endsWith(".json"))
      .toSorted()
      .at(-1)
      ?.slice(0, -".json".length)
  } catch (cause) {
    if (isMissing(cause)) return undefined
    throw cause
  }
}

export async function published(): Promise<Published | null> {
  const version = await latest()
  if (!version) return null
  const page = Page.parse(JSON.parse(await readFile(path.join(directory(), `${version}.json`), "utf8")))
  return { version, page }
}

let queue: Promise<unknown> = Promise.resolve()

/** Refuses the page if somebody published after `base`, and gives the newer page back. */
export function publish(page: Page, base: string | null): Promise<{ version: string } | { newer: Published }> {
  const next = queue.then(async () => {
    const last = await latest()
    if ((last ?? null) !== base) {
      const newer = await published()
      if (newer) return { newer }
    }
    // The clock can go back, and the new file must still be the last one.
    const now = new Date(Math.max(Date.now(), last ? timeOf(last) + 1 : 0))
    const version = now.toISOString().replaceAll(":", "-")
    await writeWhole(path.join(directory(), `${version}.json`), `${JSON.stringify(page, null, 2)}\n`)
    return { version }
  })
  queue = next.catch(() => undefined)
  return next
}

const timeOf = (version: string) => Date.parse(version.replace(/T(\d\d)-(\d\d)-/, "T$1:$2:"))

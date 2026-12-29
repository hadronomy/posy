import { cp } from "node:fs/promises"

/** A standalone build has the server only, and the image copies the rest in the same way. */
export default async function setup() {
  if (process.env.POSY_IMAGE) return
  await cp(".next/static", ".next/standalone/.next/static", { recursive: true })
  await cp("public", ".next/standalone/public", { recursive: true })
}

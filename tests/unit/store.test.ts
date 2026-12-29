import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import sharp from "sharp"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { examples } from "@/page/examples"
import { publish, published } from "@/server/store"
import { NotAPicture, store, upload } from "@/server/pictures"

const { page } = examples.personal
let data: string

beforeAll(async () => {
  data = await mkdtemp(path.join(tmpdir(), "posy-"))
  Object.assign(process.env, {
    POSY_DATA_DIR: data,
    PUBLIC_URL: "http://localhost:3000",
    AUTH_SECRET: "x".repeat(32),
    OIDC_ISSUER: "http://localhost:1411",
    OIDC_CLIENT_ID: "posy",
    OIDC_CLIENT_SECRET: "secret",
  })
})
beforeEach(() => rm(path.join(data, "pages"), { recursive: true, force: true }))
afterAll(() => rm(data, { recursive: true, force: true }))

describe("publish", () => {
  it("starts without a page, and gives the last one back", async () => {
    expect(await published()).toBeNull()
    const first = await publish(page, null)
    if ("newer" in first) throw new Error("refused")
    const second = await publish({ ...page, name: "Dos" }, first.version)
    expect((await published())?.page.name).toBe("Dos")
    expect("version" in second && second.version > first.version).toBe(true)
  })

  it("lets only one of two persons publish on the same base", async () => {
    const first = await publish(page, null)
    if ("newer" in first) throw new Error("refused")
    const results = await Promise.all(["A", "B", "C"].map((name) => publish({ ...page, name }, first.version)))
    expect(results.filter((result) => "version" in result)).toHaveLength(1)
    expect(results[1]).toMatchObject({ newer: { page: { name: "A" } } })
    expect(await readdir(path.join(data, "pages"))).toHaveLength(2)
  })

  it("puts a page after the last one when the clock goes back", async () => {
    const future = "2999-01-01T00-00-00.000Z"
    await publish(page, null)
    await writeFile(path.join(data, "pages", `${future}.json`), JSON.stringify(page))
    const next = await publish({ ...page, name: "Ahora" }, future)
    expect("version" in next && next.version).toBe("2999-01-01T00-00-00.001Z")
    expect((await published())?.page.name).toBe("Ahora")
  })
})

describe("pictures", () => {
  it("removes the location and turns the picture upright", async () => {
    const photo = await sharp({ create: { width: 3000, height: 1000, channels: 3, background: "#a33" } })
      .jpeg()
      .withExif({ IFD3: { GPSLatitude: "28/1 0/1 0/1" } })
      .withMetadata({ orientation: 6 })
      .toBuffer()
    const ref = await store(photo)
    const file = await upload(`${ref.replace("media/", "")}-640.webp`)
    const { exif, format, width, height } = await sharp(file ?? Buffer.alloc(0)).metadata()
    expect({ exif, format, width, height }).toEqual({ exif: undefined, format: "webp", width: 640, height: 1920 })
  })

  it("refuses a file that is not a picture", () =>
    expect(store(Buffer.from("<svg onload=alert(1)>"))).rejects.toThrow(NotAPicture))

  it.each(["../pages/x.json", "a-640.webp", `${"a".repeat(32)}-641.webp`])("gives nothing for %s", async (name) =>
    expect(await upload(name)).toBeNull(),
  )
})

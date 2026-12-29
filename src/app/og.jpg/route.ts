import sharp from "sharp"

import { variantOf } from "@/page/templates"
import { read } from "@/server/pictures"
import { published } from "@/server/store"

export const dynamic = "force-dynamic"

const size = { width: 1200, height: 630 }

/** The preview in a chat: the artwork of the page, with the picture of the person in the middle. */
export async function GET() {
  const found = await published()
  if (!found) return new Response("Not found\n", { status: 404 })
  const { page } = found
  const variant = variantOf(page.template, page.variant)
  const background = sharp(await read(page.cover ?? variant.art, 1280)).resize({ ...size, fit: "cover" })
  const layers = page.picture.image ? [{ input: await badge(await read(page.picture.image, 640)) }] : []
  const image = await background.composite(layers).jpeg({ quality: 82 }).toBuffer()
  return new Response(new Uint8Array(image), {
    headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=300" },
  })

  async function badge(picture: Buffer) {
    const logo = page.picture.mode === "logo"
    const side = 360
    const inside = logo ? side - 72 : side
    const shape = Buffer.from(
      `<svg width="${side}" height="${side}"><rect width="${side}" height="${side}" rx="${logo ? 86 : side / 2}"/></svg>`,
    )
    const content = await sharp(picture)
      .resize({
        width: inside,
        height: inside,
        fit: logo ? "contain" : "cover",
        background: "#ffffff",
        position: "top",
      })
      .toBuffer()
    return sharp({ create: { width: side, height: side, channels: 4, background: "#ffffff" } })
      .composite([{ input: content }, { input: shape, blend: "dest-in" }])
      .png()
      .toBuffer()
  }
}

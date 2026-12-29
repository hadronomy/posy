import sharp from "sharp"

import { variantOf } from "@/page/templates"
import { read } from "@/server/pictures"
import { published } from "@/server/store"

export const dynamic = "force-dynamic"

export async function GET() {
  const found = await published()
  if (!found) return new Response("Not found\n", { status: 404 })
  const { page } = found
  const logo = page.picture.mode === "logo"
  const source = await read(page.picture.image ?? page.cover ?? variantOf(page.template, page.variant).art, 640)
  const icon = await sharp(source)
    .resize({ width: 180, height: 180, fit: logo ? "contain" : "cover", background: "#ffffff", position: "top" })
    .flatten({ background: "#ffffff" })
    .png()
    .toBuffer()
  return new Response(new Uint8Array(icon), {
    headers: { "content-type": "image/png", "cache-control": "public, max-age=300" },
  })
}

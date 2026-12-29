import type { Metadata, Viewport } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"

import { emojisOf } from "@/page/emoji"
import { plainOf } from "@/page/markup"
import { PageView } from "@/page/PageView"
import { variantOf } from "@/page/templates"
import { env } from "@/server/env"
import { published } from "@/server/store"

export const dynamic = "force-dynamic"

const current = cache(published)

const show = <Item extends { hidden?: boolean | undefined }>(items: Item[]) => items.filter((item) => !item.hidden)

export async function generateMetadata(): Promise<Metadata> {
  const found = await current()
  if (!found) return {}
  const { language, name } = found.page
  const description = plainOf(found.page.bio).replaceAll(/\s+/g, " ").trim()
  // A chat keeps the preview of an address, so each version has its own address.
  const image = { url: `/og.jpg?v=${found.version}`, width: 1200, height: 630 }
  return {
    metadataBase: new URL(env().PUBLIC_URL),
    title: name,
    description,
    alternates: { canonical: "/" },
    icons: { icon: `/icon.png?v=${found.version}`, apple: `/icon.png?v=${found.version}` },
    openGraph: {
      type: "profile",
      title: name,
      description,
      url: "/",
      siteName: name,
      locale: language,
      images: [image],
    },
    twitter: { card: "summary_large_image" },
  }
}

export async function generateViewport(): Promise<Viewport> {
  const found = await current()
  if (!found) return {}
  const variant = variantOf(found.page.template, found.page.variant)
  return { themeColor: found.page.template === "sky" ? variant.mount : variant.paper, viewportFit: "cover" }
}

export default async function Home() {
  const found = await current()
  if (!found) notFound()
  // Hidden parts are drafts, and must not reach a visitor.
  const blocks = show(found.page.blocks).map((block) =>
    "items" in block ? ({ ...block, items: show<(typeof block.items)[number]>(block.items) } as typeof block) : block,
  )
  const page = { ...found.page, blocks }
  return <PageView page={page} emojis={emojisOf(page)} />
}

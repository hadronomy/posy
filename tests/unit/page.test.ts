import { existsSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { begin, step } from "@/editor/history"
import { problemOf } from "@/editor/problem"
import { artworkIds } from "@/page/art"
import films from "@/page/emoji-films.json"
import { emojisOf } from "@/page/emoji"
import { examples } from "@/page/examples"
import { imageUrl, widths } from "@/page/images"
import { isLink, Page } from "@/page/schema"

describe("page", () => {
  it.each(Object.entries(examples))("accepts the example %s without a change", (_, { page }) => {
    expect(Page.parse(page)).toEqual(page)
  })

  it.each(["https://example.com/a", "http://example.com", "mailto:a@example.com", "tel:+34 822 17 43 97"])(
    "accepts the address %s",
    (url) => expect(isLink(url)).toBe(true),
  )
  it.each(["", "javascript:alert(1)", "https://", "example.com", "data:text/html,x", " javascript:x", "tel:abc"])(
    "refuses the address %s",
    (url) => expect(isLink(url)).toBe(false),
  )

  it("has a file for each artwork in each width", () => {
    const missing = artworkIds
      .flatMap((id) => widths.map((width) => imageUrl(`art/${id}`, width)))
      .filter((url) => !existsSync(`public${url}`))
    expect(missing).toEqual([])
  })
})

describe("problemOf", () => {
  const { page } = examples.full

  it("finds nothing wrong in a complete page", () => expect(problemOf(page)).toBeNull())

  it("names the block, the item and the field", () => {
    const wrong = structuredClone(page)
    const links = wrong.blocks.at(-1)
    if (links?.type !== "links" || !links.items[1]) throw new Error("The example has no links.")
    links.items[1].url = "javascript:alert(1)"
    expect(problemOf(wrong)).toMatchObject({ panel: links.id, item: links.items[1].id, field: "url" })
  })

  it("names the field of the profile", () => {
    expect(problemOf({ ...page, name: " " })).toMatchObject({ panel: "profile", field: "name" })
    expect(problemOf({ ...page, email: "" })).toMatchObject({ panel: "profile", field: "email" })
  })
})

const change = (value: string, field?: string, time = 0) => ({ type: "change", value, field, time }) as const

describe("history", () => {
  it("joins fast changes of one field in one step", () => {
    let state = begin("")
    for (const [index, value] of ["M", "Ma", "Mar"].entries())
      state = step(state, change(value, "name", 1000 + index * 100))
    expect(step(state, { type: "undo" }).value).toBe("")
  })

  it("keeps slow changes and changes of other fields apart", () => {
    let state = step(begin(""), change("a", "name", 1000))
    state = step(state, change("b", "name", 3000))
    state = step(state, change("c", "bio", 3100))
    expect(state.past).toEqual(["", "a", "b"])
  })

  it("goes back and forward, and a new change ends the way forward", () => {
    const state = step(step(begin("a"), change("b")), change("c"))
    const back = step(step(state, { type: "undo" }), { type: "undo" })
    expect(back.value).toBe("a")
    expect(step(back, { type: "redo" }).value).toBe("b")
    expect(step(back, change("d")).future).toEqual([])
    expect(step(back, { type: "undo" })).toBe(back)
  })
})

describe("emoji", () => {
  const { page } = examples.shop
  const of = (bio: string) => emojisOf({ ...page, bio, blocks: [] })

  it("finds each emoji one time, also with a skin tone or with joined parts", () => {
    const text = "Hola 👋🏽 familia 👩‍👩‍👧, con ❤️ y ❤️ en 🇪🇸"
    expect(Object.keys(of(text))).toEqual(["👋🏽", "👩‍👩‍👧", "❤️", "🇪🇸"])
  })
  it("gives a film to 🦋 and a movement to ✨", () => {
    const found = of("🦋✨")
    expect(found["🦋"]?.film?.url).toBe("/emoji/1f98b.avif")
    expect(found["✨"]).toEqual({ still: "/emoji/2728.webp", motion: "twinkle" })
  })
  it("keeps numbers and signs as characters", () => {
    expect(of("+40 © 2026 ™ → ★")).toEqual({})
  })
  it("has a file for each picture and each film", () => {
    const missing = Object.entries(films)
      .flatMap(([code, seconds]) => [`${code}.webp`, ...(seconds ? [`${code}.avif`] : [])])
      .filter((file) => !existsSync(`public/emoji/${file}`))
    expect(missing).toEqual([])
  })
})

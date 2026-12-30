import { existsSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { begin, step } from "@/editor/history"
import { problemOf } from "@/editor/problem"
import { fromDocument, toDocument } from "@/editor/writer/document"
import { artworkIds } from "@/page/art"
import films from "@/page/emoji-films.json"
import { emojisOf } from "@/page/emoji"
import { endingOf, linesOf } from "@/page/Ending"
import { examples } from "@/page/examples"
import { imageUrl, widths } from "@/page/images"
import { isLink, shortOf, toLink, toProfile } from "@/page/links"
import { lookOf } from "@/page/Pictures"
import { plainOf, readProse, writeProse, type Line } from "@/page/markup"
import { Page } from "@/page/schema"

describe("page", () => {
  it.each(Object.entries(examples))("accepts the example %s without a change", (_, { page }) => {
    expect(Page.parse(page)).toEqual(page)
  })

  it("needs a picture to end with the portrait", () => {
    const page = { ...examples.personal.page, ending: "portrait" as const }
    expect(endingOf(page)).toBe("portrait")
    expect(endingOf({ ...page, picture: { ...page.picture, image: "" } })).toBeUndefined()
  })

  it("takes the form of a list with pictures from the template, until a person selects one", () => {
    const block = { type: "projects" as const, id: "p", heading: "Proyectos", items: [] }
    expect(lookOf(block, "sky")).toBe("window")
    expect(lookOf(block, "garden")).toBe("list")
    expect(lookOf({ ...block, look: "mosaic" }, "sky")).toBe("mosaic")
  })

  it.each([
    ["Nora", ["Nora"]],
    ["Casa Mora", ["Casa Mora"]],
    ["La Panadería de Santa Úrsula", ["La Panadería", "de Santa Úrsula"]],
    ["Asociación de Vecinos y Amigos del Barranco", ["Asociación de", "Vecinos y Amigos", "del Barranco"]],
    ["Electroencefalografista", ["Electroencefalografista"]],
  ])("divides the name %s in lines that stay large", (name, lines) => {
    expect(linesOf(name)).toEqual(lines)
  })

  it.each(["https://example.com/a", "http://example.com", "mailto:a@example.com", "tel:+34 822 17 43 97"])(
    "accepts the address %s",
    (url) => expect(isLink(url)).toBe(true),
  )
  it.each(["", "javascript:alert(1)", "https://", "example.com", "data:text/html,x", " javascript:x", "tel:abc"])(
    "refuses the address %s",
    (url) => expect(isLink(url)).toBe(false),
  )

  it.each([
    ["example.com", "https://example.com"],
    ["www.example.com/a?b=1", "https://www.example.com/a?b=1"],
    [" ana@example.com ", "mailto:ana@example.com"],
    ["+34 922 00 00 00", "tel:+34922000000"],
    ["https://example.com", "https://example.com"],
    ["javascript:alert(1)", "javascript:alert(1)"],
    ["hola", "hola"],
  ])("completes %s", (typed, url) => expect(toLink(typed)).toBe(url))
  it.each([
    ["instagram", "@casa.mora", "https://www.instagram.com/casa.mora"],
    ["instagram", "casamora", "https://www.instagram.com/casamora"],
    ["instagram", "instagram.com/casamora", "https://instagram.com/casamora"],
    ["whatsapp", "600 00 00 00", "https://wa.me/34600000000"],
    ["whatsapp", "+351 912 000 000", "https://wa.me/351912000000"],
    ["tiktok", "@mora", "https://www.tiktok.com/@mora"],
    ["substack", "mora", "https://mora.substack.com"],
  ] as const)("finds the profile of %s for %s", (network, typed, url) => expect(toProfile(network, typed)).toBe(url))

  it.each([
    ["instagram", "https://www.instagram.com/casa.mora", "@casa.mora"],
    ["instagram", "https://www.instagram.com/", "www.instagram.com/"],
    ["whatsapp", "https://wa.me/34600000000", "+34600000000"],
    ["tiktok", "https://www.tiktok.com/@mora", "@mora"],
    ["substack", "https://mora.substack.com", "@mora"],
    [undefined, "https://example.com/a", "example.com/a"],
    [undefined, "http://example.com", "http://example.com"],
    [undefined, "mailto:a@example.com", "a@example.com"],
    [undefined, "tel:+34822174397", "+34822174397"],
    [undefined, "", ""],
    [undefined, "https://", "https://"],
  ] as const)("shows the address of %s %s as %s", (network, url, short) => expect(shortOf(url, network)).toBe(short))

  it("has a file for each artwork in each width", () => {
    const missing = artworkIds
      .flatMap((id) => widths.map((width) => imageUrl(`art/${id}`, width)))
      .filter((url) => !existsSync(`public${url}`))
    expect(missing).toEqual([])
  })
})

describe("prose", () => {
  it.each(["", "Hola\n\nadiós", "**a *b***\n- [mi *web*](https://example.com)\n- dos\n1. uno\n2. dos\nfin"])(
    "comes back from the writer without a change: %j",
    (source) => expect(fromDocument(toDocument(source))).toBe(source),
  )

  it("reads the formats", () => {
    expect(readProse("Hola **a *todos***\n- [mi *web*](https://example.com)\n2. fin")).toEqual([
      {
        kind: "text",
        runs: [{ text: "Hola " }, { text: "a ", bold: true }, { text: "todos", bold: true, italic: true }],
      },
      {
        kind: "bullet",
        runs: [
          { text: "mi ", url: "https://example.com" },
          { text: "web", italic: true, url: "https://example.com" },
        ],
      },
      { kind: "number", runs: [{ text: "fin" }] },
    ])
  })
  it.each(["5 * 3 * 2 = 30", "*Plazas limitadas", "Hola [no](javascript:alert(1))", "a ** b", "**", "nota_1 (dos)"])(
    "keeps %s as it is",
    (text) => expect(plainOf(text)).toBe(text),
  )
  it("reads again what it wrote", () => {
    // A small generator with a fixed seed: words, spaces and signs in every mix of formats.
    let seed = 7
    const pick = <T>(list: ReadonlyArray<T>) => {
      seed = (seed * 48271) % 2147483647
      return list[seed % list.length] as T
    }
    const texts = ["a", " ", "b c", " d", "e ", "*", "**", "[", "](", "\\", "- ", "1. ", "🦋", "1.", "-", "(x)"]
    for (let round = 0; round < 4000; round++) {
      const lines: Line[] = Array.from({ length: pick([1, 2, 3]) }, () => ({
        kind: pick(["text", "bullet", "number"] as const),
        runs: Array.from({ length: pick([0, 1, 2, 3, 4]) }, () => ({
          text: pick(texts),
          ...(pick([true, false]) && { bold: true }),
          ...(pick([true, false]) && { italic: true }),
          ...(pick([true, false, false]) && { url: "https://example.com/a_(b)" }),
        })),
      }))
      const source = writeProse(lines)
      expect(plainOf(source)).toBe(lines.map(({ runs }) => runs.map((run) => run.text).join("")).join("\n"))
      expect(writeProse(readProse(source))).toBe(source)
    }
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

  it("makes one step of a visit to the writer", () => {
    let state = begin("")
    for (const [index, value] of ["a", "ab", "abc"].entries())
      state = step(state, { type: "change", value, field: "bio", session: 1, time: index * 5000 })
    state = step(state, { type: "change", value: "abcd", field: "bio", session: 2, time: 10_001 })
    expect(state.past).toEqual(["", "abc"])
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

import { examples } from "@/page/examples"
import { looks } from "@/page/schema"
import { templateIds } from "@/page/templates"

import { expect, test } from "./app"

test("shows a kind answer before the first publish", async ({ app, page }) => {
  await app.put(null)
  const answer = await page.goto("/")
  expect(answer?.status()).toBe(404)
  await expect(page.getByRole("heading", { name: "Aquí no hay nada todavía" })).toBeVisible()
})

test("the page has a preview for chats and nothing of the editor", async ({ app, page, request }) => {
  await app.put(examples.shop.page)
  await page.goto("/")
  await expect(page).toHaveTitle("Casa Mora")
  await expect(page.locator('a[href*="editar"], a[href*="acceso"]')).toHaveCount(0)
  const image = await page.locator('meta[property="og:image"]').getAttribute("content")
  const answer = await request.get(new URL(image ?? "").pathname)
  expect(answer.headers()["content-type"]).toBe("image/jpeg")
  expect((await request.get("/icon.png")).headers()["content-type"]).toBe("image/png")
})

test("a hidden part does not reach the visitor", async ({ app, request }) => {
  const shop = structuredClone(examples.shop.page)
  const [first, second] = shop.blocks
  if (first?.type !== "feature" || second?.type !== "note") throw new Error("The example changed.")
  second.hidden = true
  await app.put(shop)
  const html = await (await request.get("/")).text()
  expect(html).toContain(first.title)
  expect(html).not.toContain("martes a sábado")
})

test("the photos open, move with the keys and give the focus back", async ({ app, page }) => {
  await app.put(examples.personal.page)
  await page.goto("/")
  const feature = page.getByRole("button", { name: /Obra reciente/ })
  await feature.click()
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByRole("heading")).toHaveText("Obra reciente")
  await page.keyboard.press("ArrowRight")
  await expect(dialog.getByRole("heading")).toHaveText("Tipos y espacio")
  await dialog.getByRole("button", { name: "Imagen anterior" }).click()
  await expect(dialog.getByRole("heading")).toHaveText("Obra reciente")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(feature).toBeFocused()
})

test("a product and an activity open their details on a phone", async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await app.put(examples.shop.page)
  await page.goto("/")
  await page.getByRole("button", { name: /Mermelada de limón/ }).click()
  const sheet = page.getByRole("dialog")
  await expect(sheet.getByText("7 €")).toBeVisible()
  await expect(sheet.getByRole("link", { name: "Preguntar por la disponibilidad" })).toHaveAttribute(
    "href",
    /^mailto:tienda@example\.com\?subject=/,
  )
  await sheet.getByRole("button", { name: "Cerrar" }).click()
  await expect(sheet).toBeHidden()

  await app.put(examples.event.page)
  await page.goto("/")
  await page.getByRole("button", { name: /Taller de grabado/ }).click()
  await expect(page.getByRole("dialog").getByText("18 de junio · 20:15")).toBeVisible()
})

test("an emoji is a picture, and its film plays one time", async ({ app, page }) => {
  await app.put({ ...examples.shop.page, bio: "Todo natural 🦋 y con cariño ✨" })
  await page.goto("/")
  const bio = page.locator(".bio")
  const butterfly = bio.getByAltText("🦋")
  await expect.poll(() => butterfly.evaluate((picture: HTMLImageElement) => picture.naturalWidth)).toBe(128)
  await expect(bio.getByAltText("✨")).toBeVisible()
  await expect(bio.locator(".rolling")).toHaveCount(1)
  await expect(bio.locator(".rolling")).toHaveCount(0, { timeout: 12_000 })
})

test("nothing moves for a person who asks for less motion", async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const films: string[] = []
  page.on("request", (request) => request.url().endsWith(".avif") && films.push(request.url()))
  await app.put({ ...examples.shop.page, bio: "Todo natural 🦋" })
  await page.goto("/")
  await page.getByAltText("🦋").hover()
  await page.waitForTimeout(1000)
  expect(films).toEqual([])
  await expect(page.locator("[data-play]")).toHaveCount(0)
})

const top = () => document.documentElement.scrollTop
const toEnd = () => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })

for (const ending of [undefined, "portrait", "name"] as const)
  test(`the end of the page goes back to the top: ${ending ?? "object"}`, async ({ app, page }) => {
    await page.setViewportSize({ width: 390, height: 780 })
    await app.put({ ...examples.personal.page, ending })
    await page.goto("/")
    await page.evaluate(toEnd)
    await page.locator(".ending").click()
    await expect.poll(() => page.evaluate(top)).toBe(0)
    await expect(page.locator("#top")).toBeFocused()
    await expect(page.locator(".flight")).toHaveCount(0)
    await expect(page.locator("header h1")).toHaveCSS("opacity", "1")
    await expect(page.locator("header :is(.crop, .avatar)").first()).toBeVisible()
    // Everything that flew is back at the end of the page.
    await page.evaluate(toEnd)
    for (const part of await page.locator(".ending :is(.figure, .face, .closing)").all())
      await expect(part).toBeVisible()
  })

test("a long name at the end stays in the page", async ({ app, page }) => {
  for (const template of templateIds) {
    await app.put({
      ...examples.shop.page,
      name: "Asociación de Vecinos y Amigos del Barranco",
      template,
      ending: "name",
    })
    await page.goto("/")
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    for (const width of [320, 820, 1280]) {
      await page.setViewportSize({ width, height: 780 })
      const [name, room] = await Promise.all(
        [".closing", ".ending"].map((part) => page.locator(part).evaluate((e) => e.getBoundingClientRect().width)),
      )
      const part = (name ?? 0) / (room ?? 1)
      expect(part, `${template} at ${width}`).toBeLessThanOrEqual(1)
      expect(part, `${template} at ${width}`).toBeGreaterThan(0.5)
    }
  }
})

test("a scroll stops the way to the top", async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await app.put(examples.personal.page)
  await page.goto("/")
  await page.evaluate(toEnd)
  // The page itself sends the scroll at half of the way. A message from the test can come after the end on a slow computer.
  const half = await page.evaluate(() => {
    const middle = scrollY / 2
    const look = () => {
      if (scrollY > middle) return
      removeEventListener("scroll", look)
      dispatchEvent(new WheelEvent("wheel"))
    }
    addEventListener("scroll", look)
    return middle
  })
  await page.locator(".ending").click()
  await page.waitForFunction((middle) => scrollY <= middle, half)
  await expect(page.locator(".flight")).toHaveCount(0)
  expect(await page.evaluate(top)).toBeGreaterThan(0)
  await expect(page.locator(".ending .figure")).toBeVisible()
})

test("the way to the top is one step for a person who asks for less motion", async ({ app, page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await app.put(examples.shop.page)
  await page.goto("/")
  await page.evaluate(toEnd)
  await page.locator(".ending").click()
  expect(await page.locator(".flight").count()).toBe(0)
  await expect.poll(() => page.evaluate(top)).toBe(0)
})

test("the near button comes on the way up only", async ({ app, page }) => {
  await page.setViewportSize({ width: 390, height: 640 })
  await app.put({ ...examples.shop.page, ending: "near" })
  await page.goto("/")
  const near = page.locator(".near")
  // Two scrolls in one frame are one movement for the page.
  const move = (by: number) =>
    page.evaluate(async (y) => {
      scrollBy({ top: y, behavior: "instant" })
      for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame)
    }, by)
  // The ring gets its style when the button starts to listen.
  await expect(near.locator("circle")).toHaveAttribute("style", /dashoffset/)
  await move(700)
  await expect(near).toBeHidden()
  await move(-60)
  await expect(near).toBeVisible()
  await move(60)
  await expect(near).toBeHidden()
  await move(-60)
  await near.click()
  await expect.poll(() => page.evaluate(top)).toBe(0)
  await expect(near).toBeHidden()
})

for (const template of templateIds)
  test(`${template} leaves no gap around the picture of a featured block`, async ({ app, page }) => {
    const [first] = structuredClone(examples.shop.page).blocks
    if (first?.type !== "feature") throw new Error("The example changed.")
    const wrong: string[] = []
    for (const length of [40, 90, 240]) {
      const text = "Una mañana para aprender a hacer jabón. ".repeat(6).slice(0, length)
      await app.put({ ...examples.shop.page, template, blocks: [{ ...first, title: "Taller de jabón +40", text }] })
      await page.goto("/")
      for (const width of [320, 390, 540, 700, 900, 1180]) {
        await page.setViewportSize({ width, height: 820 })
        const gap = await page.locator(".feature").evaluate((feature) => {
          const box = (query: string) => feature.querySelector(query)?.getBoundingClientRect() ?? new DOMRect()
          const [thumb, copy] = [box(".thumb"), box(".copy")]
          const stacked = copy.top >= thumb.bottom
          return stacked
            ? feature.clientWidth - thumb.width - 2 * (thumb.left - feature.getBoundingClientRect().left)
            : copy.height - thumb.height
        })
        if (gap > 5) wrong.push(`${length} characters at ${width}: ${gap} px`)
      }
    }
    expect(wrong).toEqual([])
  })

for (const template of templateIds)
  test(`${template} holds each example in each width`, async ({ app, page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    const long = {
      ...examples.full.page,
      name: "Cooperativa Huerta del Sol Naciente",
      location: "Valle del Jerte y La Vera, Cáceres",
      seal: "Escríbenos aquí",
    }
    const wrong: string[] = []
    for (const [name, content] of [
      ...Object.entries(examples).map(([id, example]) => [id, example.page] as const),
      ["long", long] as const,
    ]) {
      await app.put({ ...content, template })
      await page.goto("/")
      for (const width of [320, 390, 540, 700, 900, 1180, 1600]) {
        await page.setViewportSize({ width, height: 820 })
        const found = await page.evaluate(() => {
          const faults: string[] = []
          const wide = document.documentElement.scrollWidth - innerWidth
          if (wide > 0) faults.push(`${wide} px too wide`)
          const title = document.querySelector("h1")
          const range = document.createRange()
          if (title) range.selectNodeContents(title)
          const lines = [...range.getClientRects()]
          for (const query of [".seal", ".avatar", ".portrait"]) {
            const other = document.querySelector(query)?.getBoundingClientRect()
            const meets = (line: DOMRect) =>
              other &&
              line.left < other.right - 1 &&
              line.right > other.left + 1 &&
              line.top < other.bottom - line.height * 0.2 &&
              line.bottom > other.top + line.height * 0.2
            if (lines.some(meets)) faults.push(`the name meets ${query}`)
          }
          for (const text of document.querySelectorAll<HTMLElement>(
            "main :is(.type, .desc, .row span, h2 span, .bio)",
          )) {
            const { left, right } = text.getBoundingClientRect()
            if (left < -1 || right > innerWidth + 1) faults.push(`"${text.textContent}" is outside`)
          }
          return faults
        })
        wrong.push(...found.map((fault) => `${name} at ${width}: ${fault}`))
      }
    }
    expect(wrong).toEqual([])
  })

const pictures = {
  ...examples.shop.page,
  blocks: [
    {
      type: "projects" as const,
      id: "pilares",
      heading: "Los pilares",
      items: [
        { id: "a", title: "Alimentación antiinflamatoria", detail: "Nutrición", image: "art/venice" as const },
        { id: "b", title: "Movimiento", detail: "", image: "art/woman-parasol" as const },
        { id: "c", title: "Buen descanso", detail: "", image: "art/lemons" as const },
        { id: "d", title: "Suplementos", detail: "Nourish, Restore y Advance", image: "art/park" as const },
        { id: "e", title: "Digestión", detail: "Física y mental", image: "art/two-pears" as const },
      ],
    },
  ],
}

for (const template of templateIds)
  test(`${template} keeps the titles beside their pictures and each word in one line`, async ({ app, page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    const wrong: string[] = []
    for (const look of looks) {
      await app.put({ ...pictures, template, blocks: pictures.blocks.map((block) => ({ ...block, look })) })
      await page.goto("/")
      await page.evaluate(() => document.fonts.ready.then(() => undefined))
      for (const width of [320, 390, 600, 750, 1180]) {
        await page.setViewportSize({ width, height: 820 })
        const found = await page.evaluate((columns) => {
          const faults: string[] = []
          const titles = [...document.querySelectorAll<HTMLElement>(".words > span")]
          const starts = new Set(titles.map((title) => Math.round(title.getBoundingClientRect().left)))
          if (!columns && starts.size > 1) faults.push(`the titles start at ${[...starts].join(", ")}`)
          for (const title of titles)
            for (const word of (title.textContent ?? "").matchAll(/\S+/g)) {
              const text = document.createTreeWalker(title, NodeFilter.SHOW_TEXT).nextNode()
              if (!text) continue
              const range = document.createRange()
              range.setStart(text, word.index)
              range.setEnd(text, word.index + word[0].length)
              if (new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size > 1)
                faults.push(`"${word[0]}" is in two lines`)
            }
          const wide = document.documentElement.scrollWidth - innerWidth
          if (wide > 0) faults.push(`${wide} px too wide`)
          return faults
        }, look === "mosaic")
        wrong.push(...found.map((fault) => `${look} at ${width}: ${fault}`))
      }
    }
    expect(wrong).toEqual([])
  })

test("the large picture follows the pointer and the keyboard, and opens its photo", async ({ app, page }) => {
  await app.put({ ...pictures, template: "sky" })
  await page.goto("/")
  const row = (name: string) => page.getByRole("button", { name })
  const front = page.locator(".window > [data-front] img")
  await expect(front).toHaveAttribute("src", /venice/)
  await row("Movimiento").hover()
  await expect(front).toHaveAttribute("src", /woman-parasol/)
  // The picture stays when the pointer leaves the list.
  await page.locator("h2").hover()
  await expect(front).toHaveAttribute("src", /woman-parasol/)
  // A pointer that only crosses a row changes nothing.
  await row("Suplementos").hover()
  await expect(front).toHaveAttribute("src", /park/)
  await page.evaluate(() => {
    const crossed = document.querySelectorAll(".row")[4]
    crossed?.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }))
    crossed?.dispatchEvent(new PointerEvent("pointerout", { bubbles: true }))
  })
  await page.waitForTimeout(200)
  await expect(front).toHaveAttribute("src", /park/)
  await row("Buen descanso").focus()
  await expect(front).toHaveAttribute("src", /lemons/)
  await page.locator(".window").click()
  await expect(page.getByRole("dialog")).toContainText("Buen descanso")
  await page.keyboard.press("Escape")
  await expect(row("Buen descanso")).toBeFocused()
  await page.setViewportSize({ width: 390, height: 780 })
  await expect(page.locator(".window")).toBeHidden()
  await expect(page.locator(".pictures .thumb").first()).toBeVisible()
})

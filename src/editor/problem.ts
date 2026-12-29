import { Page } from "@/page/schema"

/** The first thing that a person must correct before the page can be published, and where it is. */
export interface Problem {
  readonly panel: string
  readonly item?: string
  readonly field?: string
  readonly message: string
}

export function problemOf(page: Page): Problem | null {
  const parsed = Page.safeParse(page)
  const issue = parsed.error?.issues[0]
  if (!issue) return null
  const [part, block, , item, field] = issue.path
  const message = issue.message
  if (part === "blocks" && typeof block === "number") {
    const found = page.blocks[block]
    if (!found) return { panel: "home", message }
    const inside = "items" in found && typeof item === "number" ? found.items[item] : undefined
    return {
      panel: found.id,
      message,
      ...(inside && { item: inside.id }),
      field: String(inside ? field : issue.path[2]),
    }
  }
  if (part === "social") return { panel: "social", field: String(block), message }
  if (part === "picture") return { panel: "picture", message }
  if (part === "cover" || part === "template" || part === "variant") return { panel: "design", message }
  return { panel: "profile", field: String(part), message }
}

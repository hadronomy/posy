import { Page } from "@/page/schema"

/** The work of a person who did not publish yet. It stays in this browser. */
export interface Draft {
  readonly base: string | null
  readonly page: Page
}
const key = "posy-draft"

export function readDraft(): Draft | null {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "null") as Draft | null
    // A draft can be incomplete, but it must have the shape of a page.
    return stored && Array.isArray(stored.page.blocks) && Page.shape.template.safeParse(stored.page.template).success
      ? stored
      : null
  } catch {
    return null
  }
}

/** A browser can refuse the storage, for example in a private window. The editor then works without a draft. */
export function writeDraft(draft: Draft | null) {
  try {
    if (draft) localStorage.setItem(key, JSON.stringify(draft))
    else localStorage.removeItem(key)
  } catch {
    return
  }
}

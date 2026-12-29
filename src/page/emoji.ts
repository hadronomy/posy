import type { Page } from "./schema"

import { isEmoji, split } from "./graphemes"
import films from "./emoji-films.json"

/** How a still emoji moves. The others have a film of their own. */
export type Motion = "hop" | "sway" | "twinkle"

export interface Emoji {
  readonly still: string
  readonly film?: { readonly url: string; readonly seconds: number }
  readonly motion?: Motion
}
/** The pictures for the emoji of one page, by the characters of each emoji. */
export type Emojis = Readonly<Record<string, Emoji>>

/** The length of each film in seconds, and 0 for an emoji that has a still picture only. */
const seconds: Readonly<Record<string, number>> = films

const plants = new Set(
  "1f331 1f332 1f333 1f334 1f335 1f337 1f338 1f339 1f33a 1f33b 1f33c 1f33e 1f33f 1f340 1f341 1f342 1f343 1f490 1f940 1fab4 1fab7 1fabb 2618".split(
    " ",
  ),
)
const motionOf = (code: string): Motion => (code === "2728" ? "twinkle" : plants.has(code) ? "sway" : "hop")

const codeOf = (emoji: string) =>
  Array.from(emoji, (character) => character.codePointAt(0)?.toString(16).padStart(4, "0"))
    .filter((point) => point !== "fe0f")
    .join("-")

export function emojiOf(text: string): Emoji | undefined {
  const code = codeOf(text)
  const length = seconds[code]
  if (length === undefined) return undefined
  const still = `/emoji/${code}.webp`
  if (length) return { still, film: { url: `/emoji/${code}.avif`, seconds: length } }
  return { still, motion: motionOf(code) }
}

/**
 * The full list is large, so the server and the editor use it, and a visitor gets only the emoji of the page.
 * An emoji that is newer than the pictures stays a character.
 */
export function emojisOf(page: Page): Emojis {
  const found = split(JSON.stringify(page))
    .filter(isEmoji)
    .map((text) => [text, emojiOf(text)] as const)
  return Object.fromEntries(found.filter((entry): entry is [string, Emoji] => entry[1] !== undefined))
}

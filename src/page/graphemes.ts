const graphemes = new Intl.Segmenter("es", { granularity: "grapheme" })

// A sign such as © or ↗ is an emoji only if the variation selector says so.
export const isEmoji = (text: string) => /\p{Emoji_Presentation}|\uFE0F/u.test(text)

/** The characters as a person sees them. */
export const letters = (text: string): ReadonlyArray<string> =>
  Array.from(graphemes.segment(text), ({ segment }) => segment)

/** The characters of a text that has an emoji. A text without one stays in one piece. */
export const split = (text: string): ReadonlyArray<string> => (isEmoji(text) ? letters(text) : [text])

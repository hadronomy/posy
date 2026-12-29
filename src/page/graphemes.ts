const graphemes = new Intl.Segmenter("es", { granularity: "grapheme" })

// A sign such as © or ↗ is an emoji only if the variation selector says so.
export const isEmoji = (text: string) => /\p{Emoji_Presentation}|\uFE0F/u.test(text)

/** The characters as a person sees them. A text without an emoji stays in one piece. */
export const split = (text: string): ReadonlyArray<string> =>
  isEmoji(text) ? Array.from(graphemes.segment(text), ({ segment }) => segment) : [text]

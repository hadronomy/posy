"use client"

import { createContext, useContext, type ReactNode } from "react"

import type { Emojis } from "./emoji"
import { split } from "./graphemes"

export const EmojiContext = createContext<Emojis>({})

/** A text of the page, with a picture for each emoji. */
export function Text({ children }: { children: string }) {
  const emojis = useContext(EmojiContext)
  const parts = split(children).reduce<Array<ReactNode>>((made, piece, index) => {
    const emoji = emojis[piece]
    if (!emoji) {
      // One text node for the characters between two pictures keeps the kerning and the breaks of the line.
      if (typeof made.at(-1) === "string") made[made.length - 1] += piece
      else made.push(piece)
      return made
    }
    const { still, film, motion } = emoji
    const pictures = motion === "twinkle" ? 3 : 1
    made.push(
      <i key={index} className={`emoji ${motion ?? ""}`} data-film={film?.url} data-seconds={film?.seconds}>
        {Array.from({ length: pictures }, (_, layer) => (
          <img key={layer} alt={layer ? "" : piece} src={still} draggable={false} />
        ))}
      </i>,
    )
    return made
  }, [])
  // Many parents are flex boxes, where each picture is a separate item without one element around the text.
  return parts.length > 1 ? <bdi>{parts}</bdi> : parts
}

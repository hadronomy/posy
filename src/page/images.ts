import type { ImageRef } from "./schema"

/** Each picture exists in these widths. A small original stays at its own size in the larger files. */
export const widths = [640, 1280, 2400] as const
export type Width = (typeof widths)[number]

export const imageUrl = (ref: ImageRef, width: Width) => `/${ref}-${width}.webp`

export const imageSources = (ref: ImageRef, sizes: string) => ({
  src: imageUrl(ref, 1280),
  srcSet: widths.map((width) => `${imageUrl(ref, width)} ${width}w`).join(", "),
  sizes,
})

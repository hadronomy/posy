import type { HomeIcon } from "@hugeicons/core-free-icons"
import type { SVGProps } from "react"

/** The shapes of one icon, in the order that `motion.css` counts. */
export type IconShapes = typeof HomeIcon

/** An icon of Hugeicons. Its lines take the color of the text and one width, so a small icon stays clear. */
export function Glyph({ icon, ...rest }: { icon: IconShapes } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {icon.map(([Shape, { key, ...shape }]) => {
        const Tag = Shape as "path"
        return <Tag key={key} {...shape} stroke={undefined} strokeWidth={undefined} />
      })}
    </svg>
  )
}

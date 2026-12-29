import { MorphIcon } from "morphicons/react"

import type { IconShapes } from "@/page/Glyph"

/** An icon that shows a state. When the state changes, its lines move to the new shape. */
export const Morph = ({ icon }: { icon: IconShapes }) => (
  <MorphIcon icon={icon} strokeWidth={1.75} reducedMotion="user" />
)

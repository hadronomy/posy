import { Tick02Icon } from "@hugeicons/core-free-icons"
import type { ReactNode } from "react"

import { Glyph } from "@/page/Glyph"
import { colors } from "@/page/PageView"
import type { Page } from "@/page/schema"
import { variantOf } from "@/page/templates"

export interface Choice<Id extends string> {
  readonly id: Id
  readonly name: string
  readonly about: string
  readonly sample: ReactNode
}

/** Choices with a small piece of the page in each one, in the colors of the page. */
export function Samples<Id extends string>({
  page,
  kind,
  choices,
  chosen,
  pick,
}: {
  page: Page
  /** The class with the sizes of the samples. */
  kind: string
  choices: ReadonlyArray<Choice<Id>>
  chosen: Id
  pick: (id: Id) => void
}) {
  return (
    <div className={`looksGrid ${kind}`}>
      {choices.map(({ id, name, about, sample }) => (
        <button type="button" key={id} aria-pressed={id === chosen} onClick={() => pick(id)}>
          <span
            className={`sample ${page.template}`}
            style={colors(variantOf(page.template, page.variant))}
            aria-hidden="true"
          >
            {sample}
          </span>
          <span>
            {name}
            {id === chosen && <Glyph icon={Tick02Icon} />}
          </span>
          <small>{about}</small>
        </button>
      ))}
    </div>
  )
}

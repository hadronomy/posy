"use client"

import { Tooltip } from "@base-ui/react/tooltip"
import type { ButtonHTMLAttributes, ReactElement, ReactNode, Ref } from "react"

/** Names a button under the pointer. The first name waits, and the names of its neighbours come at once. */
export function Tip({ label, keys, children }: { label: string; keys?: string | undefined; children: ReactElement }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={8} className="tipPosition">
          <Tooltip.Popup className="tipName">
            {label}
            {keys && <kbd>{keys}</kbd>}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

export function Tool({
  label,
  keys,
  children,
  ...rest
}: {
  label: string
  /** The shortcut, for the name under the pointer. */
  keys?: string | undefined
  children: ReactNode
  ref?: Ref<HTMLButtonElement>
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Tip label={label} keys={keys}>
      <button type="button" className="tool" aria-label={label} {...rest}>
        {children}
      </button>
    </Tip>
  )
}

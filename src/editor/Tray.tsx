"use client"

import { Dialog } from "@base-ui/react/dialog"
import { Drawer } from "@base-ui/react/drawer"
import { useEffect, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react"

import { useMedia } from "@/page/Viewer"

export const useNarrow = () => useMedia("(max-width: 760px)")

/** The height of the keyboard. Safari puts it over the window and does not make the window smaller. */
function useKeyboard(on: boolean) {
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const view = window.visualViewport
    if (!on || !view) return
    const measure = () =>
      setHeight(view.scale === 1 ? Math.max(0, Math.round(innerHeight - view.height - view.offsetTop)) : 0)
    measure()
    view.addEventListener("resize", measure)
    view.addEventListener("scroll", measure)
    return () => {
      view.removeEventListener("resize", measure)
      view.removeEventListener("scroll", measure)
      setHeight(0)
    }
  }, [on])
  return height
}

/** A task over the editor: a dialog in a wide window, and a sheet above the keyboard in a narrow one. */
export function Tray({
  open,
  setOpen,
  title,
  className = "",
  actions,
  children,
  ...rest
}: {
  open: boolean
  setOpen: (open: boolean) => void
  title: string
  className?: string
  /** The buttons at the end of the head. */
  actions: ReactNode
  children: ReactNode
} & Pick<
  ComponentProps<typeof Dialog.Popup>,
  "initialFocus" | "finalFocus" | "style" | "onDrop" | "onDragOver" | "onDragLeave" | "onPaste" | "onKeyDown"
>) {
  const narrow = useNarrow()
  const keyboard = useKeyboard(open && narrow)
  // The two components have the same parts, and only the sheet adds the swipe.
  const UI = (narrow ? Drawer : Dialog) as typeof Dialog
  return (
    <UI.Root open={open} onOpenChange={setOpen}>
      <UI.Portal>
        <UI.Backdrop className="editorVeil" />
        <UI.Viewport
          className={`editorPlacement ${narrow ? "bottom" : ""}`}
          style={{ "--keyboard": `${keyboard}px` } as CSSProperties}
        >
          <UI.Popup className={`tray ${className}`} {...rest}>
            {narrow && <div className="grip" aria-hidden="true" />}
            <div className="trayHead">
              <UI.Title>{title}</UI.Title>
              {actions}
            </div>
            {children}
          </UI.Popup>
        </UI.Viewport>
      </UI.Portal>
    </UI.Root>
  )
}

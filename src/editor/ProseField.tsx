"use client"

import { PencilEdit02Icon } from "@hugeicons/core-free-icons"
import {
  createContext,
  lazy,
  Suspense,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import { flushSync } from "react-dom"

import { Glyph } from "@/page/Glyph"
import { plainOf } from "@/page/markup"
import { Prose } from "@/page/Prose"

import { Below, Count, type FieldProps } from "./Field"
import { Tray, useNarrow } from "./Tray"

const load = () => import("./writer/Writer")
const Writer = lazy(load)

/** The colors of the page, so that a text looks here as it looks there. */
export const PaperContext = createContext<CSSProperties>({})

/** A long text. The form shows it, and a press opens it on its own sheet with the formats. */
export function ProseField({
  label,
  value,
  set,
  max,
  hint,
  problem,
  name,
  placeholder = "Escribe aquí",
  links,
}: Omit<FieldProps, "set"> & {
  /** Every change with the same `session` comes from one visit to the writer. */
  set: (value: string, session: number) => void
  links: boolean
}) {
  const id = useId()
  const paper = useContext(PaperContext)
  const narrow = useNarrow()
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const session = useRef(0)
  const card = useRef<HTMLButtonElement>(null)
  const holder = useRef<HTMLInputElement>(null)
  const length = plainOf(value).length
  useEffect(() => void load(), [])

  const begin = () => {
    session.current = Date.now()
    flushSync(() => {
      setReady(false)
      setOpen(true)
    })
    // A phone opens its keyboard only for a focus during the touch, and the writer is not there yet.
    if (narrow) holder.current?.focus({ preventScroll: true })
  }

  return (
    <div className="field" style={paper}>
      <span className="labelLine">
        <span id={id}>{label}</span>
        <Count length={length} max={max} />
      </span>
      <button
        type="button"
        ref={card}
        name={name}
        className="proseCard"
        data-wrong={Boolean(problem) || undefined}
        aria-labelledby={`${id} ${id}-text`}
        aria-describedby={hint || problem ? `${id}-below` : undefined}
        aria-haspopup="dialog"
        onClick={begin}
      >
        <span id={`${id}-text`} className={value ? "prose" : "prose blank"}>
          {value ? <Prose bare>{value}</Prose> : placeholder}
        </span>
        <Glyph icon={PencilEdit02Icon} />
      </button>
      <Below id={`${id}-below`} problem={problem} hint={hint} />
      <Tray
        open={open}
        setOpen={setOpen}
        title={label}
        className="writer"
        initialFocus={false}
        finalFocus={card}
        style={paper}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) setOpen(false)
        }}
        actions={
          <>
            <Count length={length} max={max} />
            <button type="button" className="solid" onClick={() => setOpen(false)}>
              Listo
            </button>
          </>
        }
      >
        {!ready && <input className="keyboardHolder" ref={holder} tabIndex={-1} aria-hidden="true" />}
        <Suspense
          fallback={
            <>
              <div className="paperScroll">
                <div className="paperText">
                  <div className="writing prose">
                    <Prose>{value}</Prose>
                  </div>
                </div>
              </div>
              <div className="writerBar" />
            </>
          }
        >
          <Writer
            label={label}
            value={value}
            set={(next) => set(next, session.current)}
            links={links}
            placeholder={placeholder}
            ready={() => setReady(true)}
          />
        </Suspense>
      </Tray>
    </div>
  )
}

"use client"

import { LinkSquare02Icon } from "@hugeicons/core-free-icons"
import { useId, useState, type ReactNode } from "react"

import { Glyph } from "@/page/Glyph"
import { isLink, shortOf, toLink, toProfile } from "@/page/links"
import { NetworkIcon } from "@/page/marks"
import type { Network } from "@/page/schema"

import { LinkSign } from "./LinkSign"
import { Tip } from "./Tool"

/** Nothing until the text is near its limit. It never stops the typing, because a keyboard can still be composing. */
export function Count({ length, max }: { length: number; max: number | undefined }) {
  if (max === undefined || length <= max * 0.8) return null
  return (
    <output className="count" data-over={length > max || undefined}>
      {length} / {max}
    </output>
  )
}

/** The line below a field: what is wrong, or a hint. */
export function Below({ id, problem, hint }: { id: string; problem?: string | undefined; hint?: string | undefined }) {
  if (problem)
    return (
      <span id={id} role="alert" className="problemLine">
        <span>{problem}</span>
      </span>
    )
  return (
    hint && (
      <span id={id} className="hintLine">
        {hint}
      </span>
    )
  )
}

export interface FieldProps {
  readonly label: string
  readonly value: string
  readonly set: (value: string) => void
  readonly hint?: string | undefined
  readonly problem?: string | undefined
  readonly name?: string
  readonly placeholder?: string | undefined
  readonly max?: number | undefined
}

export function Field({
  label,
  value,
  set,
  hint,
  problem,
  max,
  name,
  placeholder,
  kind = "text",
  before,
  after,
  onFocus,
  onBlur,
}: FieldProps & {
  kind?: "text" | "url" | "email"
  before?: ReactNode
  after?: ReactNode
  onFocus?: () => void
  onBlur?: () => void
}) {
  const id = useId()
  return (
    <div className="field">
      <span className="labelLine">
        <label htmlFor={id}>{label}</label>
        <Count length={value.length} max={max} />
      </span>
      <span className="box" data-wrong={Boolean(problem) || undefined}>
        {before}
        <input
          id={id}
          name={name}
          placeholder={placeholder}
          type={kind === "email" ? "email" : "text"}
          {...(kind !== "text" && {
            inputMode: kind,
            autoCapitalize: "none",
            autoCorrect: "off",
            spellCheck: false,
          })}
          autoComplete="off"
          enterKeyHint="done"
          value={value}
          aria-invalid={Boolean(problem)}
          aria-describedby={hint || problem ? `${id}-below` : undefined}
          onFocus={onFocus}
          onBlur={onBlur}
          onChange={(event) => set(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur()
          }}
        />
        {after}
      </span>
      <Below id={`${id}-below`} problem={problem} hint={hint} />
    </div>
  )
}

/** An address in its short form. It says what it recognizes, and keeps the full address. */
export function LinkField({ network, ...field }: FieldProps & { network?: Network }) {
  const { value, set, problem } = field
  const [left, setLeft] = useState(false)
  // What the person types stays as it is until they leave, so the cursor never moves by itself.
  const [typed, setTyped] = useState<{ text: string; value: string } | null>(null)
  const text = typed?.value === value ? typed.text : shortOf(value, network)
  const complete = (from: string) => (network ? toProfile(network, from) : toLink(from))
  const url = complete(value)
  const lost = left && value !== "" && !isLink(url)
  return (
    <Field
      {...field}
      kind="url"
      value={text}
      set={(next) => {
        setLeft(false)
        setTyped({ text: next, value: next })
        set(next)
      }}
      onFocus={() => setTyped({ text, value })}
      onBlur={() => {
        setLeft(true)
        setTyped(null)
        if (url !== value) set(url)
      }}
      problem={problem ?? (lost ? "Escribe una web, un correo o un teléfono." : undefined)}
      before={
        network ? (
          <span className="linkSign" data-kind={value ? network : "none"} aria-hidden="true">
            <NetworkIcon network={network} />
          </span>
        ) : (
          <LinkSign url={url} />
        )
      }
      after={
        /^https?:/i.test(url) &&
        isLink(url) && (
          <Tip label="Abrir en otra pestaña">
            <a className="visit" href={url} target="_blank" rel="noopener" aria-label={`Abrir ${url}`}>
              <Glyph icon={LinkSquare02Icon} />
            </a>
          </Tip>
        )
      }
    />
  )
}

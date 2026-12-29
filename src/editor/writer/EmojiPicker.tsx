"use client"

import { Search01Icon } from "@hugeicons/core-free-icons"
import catalog from "emojibase-data/es/compact.json"
import { useDeferredValue, useMemo, useState, type KeyboardEvent } from "react"

import { emojiOf } from "@/page/emoji"
import { Glyph } from "@/page/Glyph"

import { focusOn } from "./focus"

const groups = [
  [0, "Caras"],
  [1, "Personas"],
  [3, "Naturaleza"],
  [4, "Comida"],
  [5, "Lugares"],
  [6, "Actividades"],
  [7, "Objetos"],
  [8, "Símbolos"],
  [9, "Banderas"],
] as const

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLowerCase()

const all = catalog.flatMap(({ unicode, label, tags = [], group, order = 0 }) => {
  const picture = emojiOf(unicode)
  if (!picture || group === undefined) return []
  return [
    { unicode, label, group, order, still: picture.still, words: plain([label, ...tags].join(" ")).split(/[\s:]+/) },
  ]
})
type Entry = (typeof all)[number]

/** Each word of the search must start a word of the emoji. An exact word comes first. */
function search(text: string): ReadonlyArray<Entry> {
  const asked = plain(text).trim().split(/\s+/)
  const fits = all.filter(({ words }) => asked.every((word) => words.some((each) => each.startsWith(word))))
  const exact = ({ words }: Entry) => (asked.every((word) => words.includes(word)) ? 0 : 1)
  return fits.toSorted((a, b) => exact(a) - exact(b) || a.order - b.order).slice(0, 80)
}

const columns = 8

/** The arrow keys go from picture to picture, and from the search to the first one. */
function move(event: KeyboardEvent<HTMLElement>) {
  const picker = event.currentTarget.closest(".emojiPicker")
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key]
  const inSearch = event.currentTarget instanceof HTMLInputElement
  if (!picker || !step || (inSearch && event.key !== "ArrowDown")) return
  event.preventDefault()
  const buttons = [...picker.querySelectorAll<HTMLButtonElement>(".emojiGrid button")]
  const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
  if (at + step < 0) picker.querySelector("input")?.focus()
  else buttons[inSearch ? 0 : Math.min(buttons.length - 1, at + step)]?.focus()
}

function Grid({ entries, pick }: { entries: ReadonlyArray<Entry>; pick: (emoji: string) => void }) {
  return (
    <div className="emojiGrid">
      {entries.map(({ unicode, label, still }) => (
        <button
          type="button"
          key={unicode}
          aria-label={label}
          title={label}
          onKeyDown={move}
          onClick={() => pick(unicode)}
        >
          <img src={still} alt="" loading="lazy" decoding="async" draggable={false} />
        </button>
      ))}
    </div>
  )
}

export default function EmojiPicker({ pick }: { pick: (emoji: string) => void }) {
  const [text, setText] = useState("")
  const asked = useDeferredValue(text)
  const found = useMemo(() => (asked.trim() ? search(asked) : null), [asked])
  return (
    <div className="emojiPicker">
      <label className="emojiSearch">
        <Glyph icon={Search01Icon} />
        <input
          ref={focusOn}
          type="search"
          placeholder="Buscar un emoji"
          aria-label="Buscar un emoji"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            move(event)
            const [first] = found ?? []
            if (event.key !== "Enter" || !first) return
            event.preventDefault()
            pick(first.unicode)
          }}
        />
      </label>
      <div className="emojiScroll">
        {found?.length === 0 && <p className="subtle">Nada con «{asked.trim()}». Prueba con otra palabra.</p>}
        {found ? (
          <Grid entries={found} pick={pick} />
        ) : (
          groups.map(([group, name]) => (
            <section key={group}>
              <h3>{name}</h3>
              <Grid entries={all.filter((entry) => entry.group === group)} pick={pick} />
            </section>
          ))
        )}
      </div>
    </div>
  )
}

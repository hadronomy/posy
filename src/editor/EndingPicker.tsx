import { Tick02Icon } from "@hugeicons/core-free-icons"

import { endingOf, Face, Figure } from "@/page/Ending"
import { Glyph } from "@/page/Glyph"
import { letters } from "@/page/graphemes"
import { Icon } from "@/page/marks"
import { colors, framing } from "@/page/PageView"
import type { Page } from "@/page/schema"
import { variantOf } from "@/page/templates"

import { reveal } from "./reveal"

const endings = {
  object: { name: "Objeto", about: "El de la plantilla" },
  portrait: { name: "Retrato", about: "Tu foto vuela arriba" },
  name: { name: "Nombre", about: "Grande, al final" },
  near: { name: "Siempre cerca", about: "Un botón al subir" },
} as const
type Choice = keyof typeof endings

function Sample({ choice, page }: { choice: Choice; page: Page }) {
  if (choice === "object") return <Figure template={page.template} />
  if (choice === "portrait") return <Face picture={page.picture} style={framing(page.picture)} />
  if (choice === "name") return <span className="closing">{letters(page.name.trim()).slice(0, 2).join("")}</span>
  return (
    <span className="near" data-on="">
      <svg viewBox="0 0 52 52" className="ring" aria-hidden="true">
        <circle cx="26" cy="26" r="24.5" pathLength="1" strokeDashoffset="0.35" />
      </svg>
      <Icon name="up" />
    </span>
  )
}

/** What sends a visitor back to the top, in the colors of the page. */
export function EndingPicker({ page, change }: { page: Page; change: (page: Page) => void }) {
  const chosen = endingOf(page) ?? "object"
  const pick = (choice: Choice) => {
    const { ending: _, ...rest } = page
    change(choice === "object" ? rest : { ...rest, ending: choice })
    requestAnimationFrame(() => reveal("footer"))
  }
  return (
    <>
      <h3>Final de la página</h3>
      <div className="looksGrid endings">
        {(Object.keys(endings) as Choice[])
          .filter((choice) => choice !== "portrait" || page.picture.image)
          .map((choice) => (
            <button type="button" key={choice} aria-pressed={choice === chosen} onClick={() => pick(choice)}>
              <span
                className={`sample ${page.template}`}
                style={colors(variantOf(page.template, page.variant))}
                aria-hidden="true"
              >
                <Sample choice={choice} page={page} />
              </span>
              <span>
                {endings[choice].name}
                {choice === chosen && <Glyph icon={Tick02Icon} />}
              </span>
              <small>{endings[choice].about}</small>
            </button>
          ))}
      </div>
    </>
  )
}

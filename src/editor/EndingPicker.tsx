import { endingOf, Face, Figure } from "@/page/Ending"
import { letters } from "@/page/graphemes"
import { Icon } from "@/page/marks"
import { framing } from "@/page/PageView"
import type { Page } from "@/page/schema"

import { reveal } from "./reveal"
import { Samples, type Choice } from "./Samples"

type Ending = "object" | NonNullable<Page["ending"]>

/** What sends a visitor back to the top. */
export function EndingPicker({ page, change }: { page: Page; change: (page: Page) => void }) {
  const choices: ReadonlyArray<Choice<Ending>> = [
    { id: "object", name: "Objeto", about: "El de la plantilla", sample: <Figure template={page.template} /> },
    {
      id: "portrait",
      name: "Retrato",
      about: "Tu foto vuela arriba",
      sample: <Face picture={page.picture} style={framing(page.picture)} />,
    },
    {
      id: "name",
      name: "Nombre",
      about: "Grande, al final",
      sample: <span className="closing">{letters(page.name.trim()).slice(0, 2).join("")}</span>,
    },
    {
      id: "near",
      name: "Siempre cerca",
      about: "Un botón al subir",
      sample: (
        <span className="near" data-on="">
          <svg viewBox="0 0 52 52" className="ring" aria-hidden="true">
            <circle cx="26" cy="26" r="24.5" pathLength="1" strokeDashoffset="0.35" />
          </svg>
          <Icon name="up" />
        </span>
      ),
    },
  ]
  return (
    <>
      <h3>Final de la página</h3>
      <Samples
        page={page}
        kind="endings"
        choices={choices.filter(({ id }) => id !== "portrait" || page.picture.image)}
        chosen={endingOf(page) ?? "object"}
        pick={(id) => {
          const { ending: _, ...rest } = page
          change(id === "object" ? rest : { ...rest, ending: id })
          requestAnimationFrame(() => reveal("footer"))
        }}
      />
    </>
  )
}

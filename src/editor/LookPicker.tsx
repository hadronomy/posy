import { imageUrl } from "@/page/images"
import { lookOf } from "@/page/Pictures"
import { looks, type BlockOf, type Look, type Page } from "@/page/schema"

import { Below } from "./Field"
import { reveal } from "./reveal"
import { Samples } from "./Samples"

type Block = BlockOf<"projects">

const names: Readonly<Record<Look, { readonly name: string; readonly about: string; readonly pictures: number }>> = {
  window: { name: "Ventana", about: "Una imagen grande", pictures: 1 },
  prints: { name: "Copias", about: "Fotos en papel", pictures: 2 },
  mosaic: { name: "Mosaico", about: "Las imágenes primero", pictures: 5 },
  list: { name: "Lista", about: "Miniaturas y títulos", pictures: 3 },
}
const spare = ["art/garden-argenteuil", "art/venice", "art/lemons", "art/park", "art/woman-parasol"] as const

/** The form of a list with pictures, with the pictures of that list. */
export function LookPicker({ page, block, set }: { page: Page; block: Block; set: (block: Block) => void }) {
  const own = block.items.filter((item) => !item.hidden).map((item) => item.image)
  const images = [...new Set([...own, ...spare])]
  const chosen = lookOf(block, page.template)
  return (
    <div className="field lookField">
      <span className="labelLine">Forma de la lista</span>
      <Samples
        page={page}
        kind="looks"
        choices={looks.map((id) => ({
          id,
          ...names[id],
          sample: (
            <span className="miniature" data-look={id}>
              {images.slice(0, names[id].pictures).map((image) => (
                <span key={image}>
                  <img alt="" src={imageUrl(image, 640)} />
                </span>
              ))}
            </span>
          ),
        }))}
        chosen={chosen}
        pick={(look) => {
          set({ ...block, look })
          requestAnimationFrame(() => reveal(`[data-part="${CSS.escape(block.id)}"]`))
        }}
      />
      {chosen === "window" && (
        <Below
          id={`${block.id}-look`}
          hint="La imagen cambia con el puntero. En un móvil, la lista tiene la forma Copias."
        />
      )}
    </div>
  )
}

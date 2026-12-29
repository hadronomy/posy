import {
  Calendar03Icon,
  Layout2ColumnIcon,
  Folder02Icon,
  GridViewIcon,
  Image01Icon,
  Link01Icon,
  Note01Icon,
  ShoppingBasket01Icon,
} from "@hugeicons/core-free-icons"

import type { IconShapes } from "@/page/Glyph"

import { plainOf } from "@/page/markup"
import { limits, newId, type Block, type BlockType, type ListBlock } from "@/page/schema"

/** One field of a block or of an item. */
export interface FieldSpec {
  readonly key: string
  readonly label: string
  /** `prose` is a long text with formats. In a block that is itself a link, it is `bare` and has no links. */
  readonly kind: "text" | "prose" | "bare" | "url" | "image"
  readonly max?: number
  readonly placeholder?: string
  readonly hint?: string
}

const title: FieldSpec = { key: "title", label: "Título", kind: "text", max: limits.title }
const heading: FieldSpec = {
  key: "heading",
  label: "Título de la sección",
  kind: "text",
  max: limits.heading,
}
const image: FieldSpec = { key: "image", label: "Imagen", kind: "image" }
const url: FieldSpec = { key: "url", label: "Destino", kind: "url", placeholder: "Web, correo o teléfono" }
const detail: FieldSpec = { key: "detail", label: "Texto secundario", kind: "text", max: limits.detail }
const description: FieldSpec = { key: "text", label: "Descripción", kind: "prose", max: limits.description }
const short = (max: number): FieldSpec => ({ ...description, kind: "bare", max })

interface BlockSpec<Type extends BlockType> {
  readonly name: string
  /** What a person can do with it, in the menu that adds a block. */
  readonly about: string
  readonly icon: IconShapes
  readonly fields: ReadonlyArray<FieldSpec>
  readonly blank: () => Extract<Block, { type: Type }>
}

export const blockSpecs: { readonly [Type in BlockType]: BlockSpec<Type> } = {
  feature: {
    name: "Destacado",
    about: "Una imagen grande con un título",
    icon: Image01Icon,
    fields: [
      title,
      short(limits.feature),
      { key: "action", label: "Texto del botón", kind: "text", max: limits.action },
      image,
      { ...url, hint: "Sin destino, abre las fotos de la página." },
    ],
    blank: () => ({
      type: "feature",
      id: newId(),
      title: "Destacado",
      text: "",
      action: "Ver más",
      image: "art/garden-argenteuil",
      url: "",
    }),
  },
  links: {
    name: "Enlaces",
    about: "Webs, teléfonos y correos",
    icon: Link01Icon,
    fields: [heading],
    blank: () => ({ type: "links", id: newId(), heading: "Enlaces", items: [] }),
  },
  note: {
    name: "Nota",
    about: "Un aviso corto o un horario",
    icon: Note01Icon,
    fields: [{ key: "text", label: "Texto", kind: "prose", max: limits.note, placeholder: "Escribe aquí tu nota" }],
    blank: () => ({ type: "note", id: newId(), text: "" }),
  },
  products: {
    name: "Productos",
    about: "Artículos con foto y precio",
    icon: ShoppingBasket01Icon,
    fields: [heading],
    blank: () => ({ type: "products", id: newId(), heading: "Productos", items: [] }),
  },
  gallery: {
    name: "Galería",
    about: "Fotos, vídeos y música",
    icon: GridViewIcon,
    fields: [heading],
    blank: () => ({ type: "gallery", id: newId(), heading: "Galería", items: [] }),
  },
  projects: {
    name: "Proyectos",
    about: "Una lista con miniaturas",
    icon: Folder02Icon,
    fields: [heading],
    blank: () => ({ type: "projects", id: newId(), heading: "Proyectos", items: [] }),
  },
  programme: {
    name: "Programa",
    about: "Actividades con hora y lugar",
    icon: Calendar03Icon,
    fields: [heading, { key: "date", label: "Fecha", kind: "text", max: limits.date, placeholder: "18 de junio" }],
    blank: () => ({ type: "programme", id: newId(), heading: "Programa", date: "", items: [] }),
  },
  cards: {
    name: "Tarjetas",
    about: "Dos enlaces con descripción",
    icon: Layout2ColumnIcon,
    fields: [],
    blank: () => ({ type: "cards", id: newId(), items: [] }),
  },
}

interface ItemSpec<Type extends ListBlock["type"]> {
  readonly add: string
  readonly fields: ReadonlyArray<FieldSpec>
  readonly blank: () => Extract<Block, { type: Type }>["items"][number]
}

export const itemSpecs: { readonly [Type in ListBlock["type"]]: ItemSpec<Type> } = {
  links: {
    add: "Añadir enlace",
    fields: [title, url, detail],
    blank: () => ({ id: newId(), title: "", detail: "", url: "" }),
  },
  cards: {
    add: "Añadir tarjeta",
    fields: [
      title,
      short(limits.card),
      url,
      { ...detail, label: "Pie", max: limits.foot, placeholder: "Leer en Substack" },
    ],
    blank: () => ({ id: newId(), title: "", text: "", detail: "", url: "" }),
  },
  products: {
    add: "Añadir producto",
    fields: [
      title,
      { key: "price", label: "Precio", kind: "text", max: limits.price, placeholder: "8 €" },
      description,
      image,
    ],
    blank: () => ({ id: newId(), title: "", price: "", text: "", image: "art/lemons" }),
  },
  projects: {
    add: "Añadir proyecto",
    fields: [title, { ...detail, label: "Categoría" }, image],
    blank: () => ({ id: newId(), title: "", detail: "", image: "art/wendingen" }),
  },
  programme: {
    add: "Añadir actividad",
    fields: [
      { key: "time", label: "Hora", kind: "text", max: limits.time, placeholder: "19:00" },
      title,
      { key: "place", label: "Lugar", kind: "text", max: limits.place },
      description,
    ],
    blank: () => ({ id: newId(), time: "", title: "", place: "", text: "" }),
  },
  gallery: {
    add: "Añadir foto o vídeo",
    fields: [title, image, { ...url, hint: "Sin destino, la foto se abre en grande." }],
    blank: () => ({ id: newId(), title: "", image: "art/by-the-sea", url: "" }),
  },
}

/** The second line of a block in the list. */
export function summary(block: Block): string {
  if (block.type === "feature") return block.title
  if (block.type === "note") return plainOf(block.text)
  if (block.type === "cards") return block.items.map((item) => item.title).join(", ")
  return block.heading
}

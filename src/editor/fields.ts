import {
  CalendarClock,
  FolderOpen,
  Image,
  LayoutGrid,
  Link2,
  type LucideIcon,
  NotebookText,
  PanelsTopLeft,
  ShoppingBasket,
} from "lucide-react"

import { newId, type Block, type BlockType, type ListBlock } from "@/page/schema"

/** One field of a block or of an item. `long` is a text of more than one line. */
export interface FieldSpec {
  readonly key: string
  readonly label: string
  readonly kind: "text" | "long" | "url" | "image"
  readonly placeholder?: string
  readonly hint?: string
}

const title: FieldSpec = { key: "title", label: "Título", kind: "text" }
const heading: FieldSpec = { key: "heading", label: "Título de la sección", kind: "text" }
const image: FieldSpec = { key: "image", label: "Imagen", kind: "image" }
const url: FieldSpec = { key: "url", label: "Destino", kind: "url", placeholder: "https://" }
const description: FieldSpec = { key: "text", label: "Descripción", kind: "long" }

interface BlockSpec<Type extends BlockType> {
  readonly name: string
  /** What a person can do with it, in the menu that adds a block. */
  readonly about: string
  readonly icon: LucideIcon
  readonly fields: ReadonlyArray<FieldSpec>
  readonly blank: () => Extract<Block, { type: Type }>
}

export const blockSpecs: { readonly [Type in BlockType]: BlockSpec<Type> } = {
  feature: {
    name: "Destacado",
    about: "Una imagen grande con un título",
    icon: Image,
    fields: [
      title,
      description,
      { key: "action", label: "Texto del botón", kind: "text" },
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
    icon: Link2,
    fields: [heading],
    blank: () => ({ type: "links", id: newId(), heading: "Enlaces", items: [] }),
  },
  note: {
    name: "Nota",
    about: "Un aviso corto o un horario",
    icon: NotebookText,
    fields: [{ key: "text", label: "Texto", kind: "long" }],
    blank: () => ({ type: "note", id: newId(), text: "Escribe aquí tu nota." }),
  },
  products: {
    name: "Productos",
    about: "Artículos con foto y precio",
    icon: ShoppingBasket,
    fields: [heading],
    blank: () => ({ type: "products", id: newId(), heading: "Productos", items: [] }),
  },
  gallery: {
    name: "Galería",
    about: "Fotos, vídeos y música",
    icon: LayoutGrid,
    fields: [heading],
    blank: () => ({ type: "gallery", id: newId(), heading: "Galería", items: [] }),
  },
  projects: {
    name: "Proyectos",
    about: "Una lista con miniaturas",
    icon: FolderOpen,
    fields: [heading],
    blank: () => ({ type: "projects", id: newId(), heading: "Proyectos", items: [] }),
  },
  programme: {
    name: "Programa",
    about: "Actividades con hora y lugar",
    icon: CalendarClock,
    fields: [heading, { key: "date", label: "Fecha", kind: "text", placeholder: "18 de junio" }],
    blank: () => ({ type: "programme", id: newId(), heading: "Programa", date: "", items: [] }),
  },
  cards: {
    name: "Tarjetas",
    about: "Dos enlaces con descripción",
    icon: PanelsTopLeft,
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
    fields: [title, url, { key: "detail", label: "Texto secundario", kind: "text" }],
    blank: () => ({ id: newId(), title: "", detail: "", url: "" }),
  },
  cards: {
    add: "Añadir tarjeta",
    fields: [title, description, url, { key: "detail", label: "Pie", kind: "text", placeholder: "Leer en Substack" }],
    blank: () => ({ id: newId(), title: "", text: "", detail: "", url: "" }),
  },
  products: {
    add: "Añadir producto",
    fields: [title, { key: "price", label: "Precio", kind: "text", placeholder: "8 €" }, description, image],
    blank: () => ({ id: newId(), title: "", price: "", text: "", image: "art/lemons" }),
  },
  projects: {
    add: "Añadir proyecto",
    fields: [title, { key: "detail", label: "Categoría", kind: "text" }, image],
    blank: () => ({ id: newId(), title: "", detail: "", image: "art/wendingen" }),
  },
  programme: {
    add: "Añadir actividad",
    fields: [
      { key: "time", label: "Hora", kind: "text", placeholder: "19:00" },
      title,
      { key: "place", label: "Lugar", kind: "text" },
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
  if (block.type === "note") return block.text
  if (block.type === "cards") return block.items.map((item) => item.title).join(", ")
  return block.heading
}

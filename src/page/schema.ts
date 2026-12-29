import { z } from "zod"

import { templates, type TemplateId } from "./templates"

/**
 * A page is one JSON document. The editor changes it, the store keeps it, and the templates draw it.
 * The messages are for the person at the editor.
 */

const text = (max: number) => z.string().trim().max(max, `Usa ${max} caracteres como máximo.`)
const title = (max = 80) => text(max).min(1, "Escribe un título.")

const linkSchemes = ["https:", "http:", "mailto:", "tel:"]
export function isLink(value: string): boolean {
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value) || /^tel:\+?[\d ()-]{3,}$/i.test(value)) return true
  if (!/^https?:\/\/[^\s/]+/i.test(value)) return false
  return URL.canParse(value) && linkSchemes.includes(new URL(value).protocol)
}
const link = text(500).refine(isLink, "Escribe una dirección completa, con https://, mailto: o tel:.")
const optionalLink = z.union([z.literal(""), link], "Escribe una dirección completa, con https://, mailto: o tel:.")

/** `art/<name>` is a picture of this repository, and `media/<hash>` is one that a person uploaded. */
export const ImageRef = z.string().regex(/^(art|media)\/[a-z0-9-]+$/, "Elige una imagen.")
export type ImageRef = z.infer<typeof ImageRef>

const id = z.string().min(1).max(60)

const FeatureBlock = z.object({
  type: z.literal("feature"),
  id,
  hidden: z.boolean().optional(),
  title: title(),
  text: text(240),
  action: text(40).min(1, "Escribe el texto del botón."),
  image: ImageRef,
  /** Without an address, the block opens the pictures of the page. */
  url: optionalLink,
})

const NoteBlock = z.object({
  type: z.literal("note"),
  id,
  hidden: z.boolean().optional(),
  text: text(280).min(1, "Escribe el texto de la nota."),
})

/** A block with a heading and a list, which the editor treats in one way. */
const list = <const Type extends string, Item extends z.ZodRawShape>(type: Type, item: Item, max = 24) =>
  z.object({
    type: z.literal(type),
    id,
    hidden: z.boolean().optional(),
    heading: title(60),
    items: z.array(z.object({ id, hidden: z.boolean().optional(), ...item })).max(max),
  })

const CardsBlock = z.object({
  type: z.literal("cards"),
  id,
  hidden: z.boolean().optional(),
  items: z
    .array(
      z.object({ id, hidden: z.boolean().optional(), title: title(), text: text(160), detail: text(40), url: link }),
    )
    .max(4),
})
const LinksBlock = list("links", { title: title(), detail: text(60), url: link })
const ProjectsBlock = list("projects", { title: title(), detail: text(60), image: ImageRef })
const ProductsBlock = list("products", { title: title(), price: text(24), text: text(400), image: ImageRef })
const ProgrammeBlock = list("programme", {
  time: text(12).min(1, "Escribe la hora."),
  title: title(),
  place: text(60),
  text: text(400),
}).extend({ date: text(40) })
/** A picture without an address opens large. With one, it is a link to a video, a song or another page. */
const GalleryBlock = list("gallery", { title: title(), image: ImageRef, url: optionalLink })

export const Block = z.discriminatedUnion("type", [
  FeatureBlock,
  NoteBlock,
  CardsBlock,
  LinksBlock,
  ProjectsBlock,
  ProductsBlock,
  ProgrammeBlock,
  GalleryBlock,
])
export type Block = z.infer<typeof Block>
export type BlockType = Block["type"]
export type BlockOf<Type extends BlockType> = Extract<Block, { type: Type }>
export type ListBlock = Extract<Block, { items: ReadonlyArray<unknown> }>
export type ItemOf<Type extends ListBlock["type"]> = BlockOf<Type>["items"][number]

export const networks = {
  instagram: "Instagram",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
  substack: "Substack",
  github: "GitHub",
} as const
export type Network = keyof typeof networks
export const networkIds = Object.keys(networks) as Network[]

const Picture = z.object({
  image: ImageRef.optional(),
  /** Only the template Sky draws a stamp. The others show a photo. */
  mode: z.enum(["photo", "logo", "stamp"]),
  zoom: z.number().min(1).max(3),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
})
export type Picture = z.infer<typeof Picture>

export const Page = z
  .object({
    template: z.enum(Object.keys(templates) as [TemplateId, ...TemplateId[]]),
    variant: z.number().int().min(0).max(2),
    headings: z.enum(["template", "plain"]),
    language: z.enum(["es", "en"]),
    /** Takes the place of the artwork of the template. */
    cover: ImageRef.optional(),
    name: text(60).min(1, "Escribe tu nombre."),
    bio: text(320),
    location: text(60),
    email: z.union([z.literal(""), z.email()], "Comprueba el correo electrónico."),
    /** The text around the seal, which writes an email. */
    seal: text(15),
    picture: Picture,
    social: z.partialRecord(z.enum(networkIds as [Network, ...Network[]]), link),
    blocks: z.array(Block).max(24),
  })
  .refine((page) => !page.seal || page.email, { path: ["email"], message: "El sello necesita un correo electrónico." })
export type Page = z.infer<typeof Page>

export const newId = () => crypto.randomUUID().slice(0, 8)

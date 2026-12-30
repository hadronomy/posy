import { z } from "zod"

import { isLink } from "./links"
import { plainOf } from "./markup"
import { templates, type TemplateId } from "./templates"

/**
 * A page is one JSON document. The editor changes it, the store keeps it, and the templates draw it.
 * The messages are for the person at the editor.
 */

/** The longest text of each field, in the characters that a person sees. */
export const limits = {
  name: 60,
  bio: 600,
  location: 60,
  seal: 15,
  title: 80,
  heading: 60,
  action: 40,
  feature: 400,
  note: 600,
  card: 240,
  foot: 40,
  detail: 60,
  price: 24,
  time: 12,
  place: 60,
  date: 40,
  description: 3000,
} as const

const text = (max: number) => z.string().trim().max(max, `Usa ${max} caracteres como máximo.`)
/** A text with a format, as `markup.ts` reads it. The signs and the addresses do not count for the limit. */
const prose = (max: number) =>
  z
    .string()
    .trim()
    .max(max * 8, `Usa ${max} caracteres como máximo.`)
    .refine((value) => plainOf(value).length <= max, `Usa ${max} caracteres como máximo.`)
const title = (max: number = limits.title) => text(max).min(1, "Escribe un título.")

const addressMessage = "Escribe una web, un correo o un teléfono."
const link = text(500).refine(isLink, addressMessage)
const optionalLink = z.union([z.literal(""), link], addressMessage)

/** `art/<name>` is a picture of this repository, and `media/<hash>` is one that a person uploaded. */
export const ImageRef = z.string().regex(/^(art|media)\/[a-z0-9-]+$/, "Elige una imagen.")
export type ImageRef = z.infer<typeof ImageRef>

const id = z.string().min(1).max(60)

const FeatureBlock = z.object({
  type: z.literal("feature"),
  id,
  hidden: z.boolean().optional(),
  title: title(),
  text: prose(limits.feature),
  action: text(limits.action).min(1, "Escribe el texto del botón."),
  image: ImageRef,
  /** Without an address, the block opens the pictures of the page. */
  url: optionalLink,
})

const NoteBlock = z.object({
  type: z.literal("note"),
  id,
  hidden: z.boolean().optional(),
  text: prose(limits.note).min(1, "Escribe el texto de la nota."),
})

/** A block with a heading and a list, which the editor treats in one way. */
const list = <const Type extends string, Item extends z.ZodRawShape>(type: Type, item: Item, max = 24) =>
  z.object({
    type: z.literal(type),
    id,
    hidden: z.boolean().optional(),
    heading: title(limits.heading),
    items: z.array(z.object({ id, hidden: z.boolean().optional(), ...item })).max(max),
  })

const CardsBlock = z.object({
  type: z.literal("cards"),
  id,
  hidden: z.boolean().optional(),
  items: z
    .array(
      z.object({
        id,
        hidden: z.boolean().optional(),
        title: title(),
        text: prose(limits.card),
        detail: text(limits.foot),
        url: link,
      }),
    )
    .max(4),
})
const LinksBlock = list("links", { title: title(), detail: text(limits.detail), url: link })
export const looks = ["window", "prints", "mosaic", "list"] as const
export type Look = (typeof looks)[number]
const ProjectsBlock = list("projects", { title: title(), detail: text(limits.detail), image: ImageRef }).extend({
  /** The form of the list. Without it, the template decides. */
  look: z.enum(looks).optional(),
})
const ProductsBlock = list("products", {
  title: title(),
  price: text(limits.price),
  text: prose(limits.description),
  image: ImageRef,
})
const ProgrammeBlock = list("programme", {
  time: text(limits.time).min(1, "Escribe la hora."),
  title: title(),
  place: text(limits.place),
  text: prose(limits.description),
}).extend({ date: text(limits.date) })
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
    /** What sends a visitor back to the top. Without it, the object of the template does. */
    ending: z.enum(["portrait", "name", "near"]).optional(),
    /** Takes the place of the artwork of the template. */
    cover: ImageRef.optional(),
    name: text(limits.name).min(1, "Escribe tu nombre."),
    bio: prose(limits.bio),
    location: text(limits.location),
    email: z.union([z.literal(""), z.email()], "Comprueba el correo electrónico."),
    /** The text around the seal, which writes an email. */
    seal: text(limits.seal),
    picture: Picture,
    social: z.partialRecord(z.enum(networkIds as [Network, ...Network[]]), link),
    blocks: z.array(Block).max(24),
  })
  .refine((page) => !page.seal || page.email, { path: ["email"], message: "El sello necesita un correo electrónico." })
export type Page = z.infer<typeof Page>

export const newId = () => crypto.randomUUID().slice(0, 8)

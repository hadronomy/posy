import type { ArtRef } from "./art"

/** A color set of a template, with the artwork that it was made for. */
export interface Variant {
  readonly name: string
  readonly art: ArtRef
  readonly ink: string
  readonly soft: string
  readonly paper: string
  readonly accent: string
  readonly mount: string
  readonly tint: string
}
export interface Template {
  readonly name: string
  /** Who it is for, in the words of the editor. */
  readonly use: string
  readonly variants: readonly [Variant, Variant, Variant]
}

export const templates = {
  sky: {
    name: "Cielo",
    use: "Para todo",
    variants: [
      {
        name: "Mañana",
        art: "art/clouds-campagna",
        ink: "#192e48",
        soft: "#485b70",
        paper: "#fffef7",
        accent: "#b84027",
        mount: "#718694",
        tint: "#ffebce",
      },
      {
        name: "Ocaso",
        art: "art/sun-campagna",
        ink: "#35253b",
        soft: "#604a56",
        paper: "#fcf0df",
        accent: "#9a3828",
        mount: "#85644c",
        tint: "#f4ddc1",
      },
      {
        name: "Bruma",
        art: "art/boats-le-havre",
        ink: "#e5f3f0",
        soft: "#c1d9df",
        paper: "#173843",
        accent: "#f4c283",
        mount: "#647876",
        tint: "#254b54",
      },
    ],
  },
  garden: {
    name: "Jardín",
    use: "Personas y oficios",
    variants: [
      {
        name: "Girasoles",
        art: "art/garden-vetheuil",
        ink: "#203e32",
        soft: "#495e4a",
        paper: "#f7f6e8",
        accent: "#ab421f",
        mount: "#234639",
        tint: "#eaeed9",
      },
      {
        name: "Nenúfares",
        art: "art/japanese-footbridge",
        ink: "#263944",
        soft: "#455e66",
        paper: "#eff4ee",
        accent: "#235b72",
        mount: "#26484e",
        tint: "#dfe9e6",
      },
      {
        name: "Huerto",
        art: "art/garden-eragny",
        ink: "#f3edc6",
        soft: "#c4ceb4",
        paper: "#192f27",
        accent: "#eabb73",
        mount: "#365341",
        tint: "#294535",
      },
    ],
  },
  inks: {
    name: "Dos tintas",
    use: "Talleres y estudios",
    variants: [
      {
        name: "Cobalto",
        art: "art/ships-coastline",
        ink: "#113ea5",
        soft: "#133987",
        paper: "#fff5dc",
        accent: "#113ea5",
        mount: "#fff5dc",
        tint: "#fff5dc",
      },
      {
        name: "Pino",
        art: "art/mountain-hut",
        ink: "#154b3c",
        soft: "#214c40",
        paper: "#f3efd5",
        accent: "#154b3c",
        mount: "#f3efd5",
        tint: "#f3efd5",
      },
      {
        name: "Bermellón",
        art: "art/unfurled-waves",
        ink: "#a72f1b",
        soft: "#8b321c",
        paper: "#fff0d6",
        accent: "#a72f1b",
        mount: "#fff0d6",
        tint: "#fff0d6",
      },
    ],
  },
  market: {
    name: "Mercado",
    use: "Tiendas",
    variants: [
      {
        name: "Cereza",
        art: "art/red-cherries",
        ink: "#761e21",
        soft: "#6c4540",
        paper: "#fff7db",
        accent: "#ae241f",
        mount: "#ae241f",
        tint: "#f4e8bb",
      },
      {
        name: "Limón",
        art: "art/lemons",
        ink: "#234729",
        soft: "#415635",
        paper: "#fff7d9",
        accent: "#3a602f",
        mount: "#3a602f",
        tint: "#ece8ae",
      },
      {
        name: "Pera",
        art: "art/two-pears",
        ink: "#3f2a1c",
        soft: "#6a4e36",
        paper: "#faf0ce",
        accent: "#934125",
        mount: "#934125",
        tint: "#f1e0bb",
      },
    ],
  },
  index: {
    name: "Índice",
    use: "Portafolios y servicios",
    variants: [
      {
        name: "Ultramar",
        art: "art/composition-figures",
        ink: "#161a22",
        soft: "#47515f",
        paper: "#fcfcf9",
        accent: "#164ccc",
        mount: "#164ccc",
        tint: "#e9edff",
      },
      {
        name: "Musgo",
        art: "art/park",
        ink: "#222c24",
        soft: "#545d41",
        paper: "#f7f8f2",
        accent: "#456212",
        mount: "#456212",
        tint: "#e2edca",
      },
      {
        name: "Carbón",
        art: "art/tree-architecture",
        ink: "#f1f0eb",
        soft: "#c4c6c1",
        paper: "#20211e",
        accent: "#efb96b",
        mount: "#efb96b",
        tint: "#34352e",
      },
    ],
  },
  bill: {
    name: "Cartel",
    use: "Eventos",
    variants: [
      {
        name: "Ácido",
        art: "art/political-drama",
        ink: "#14160f",
        soft: "#343822",
        paper: "#d5f655",
        accent: "#14160f",
        mount: "#14160f",
        tint: "#bfdd49",
      },
      {
        name: "Noche",
        art: "art/theatre-libre",
        ink: "#ffb595",
        soft: "#ffd0b6",
        paper: "#201b1a",
        accent: "#ffb595",
        mount: "#ffb595",
        tint: "#342b28",
      },
      {
        name: "Matiné",
        art: "art/at-the-concert",
        ink: "#241b17",
        soft: "#48332a",
        paper: "#ffa477",
        accent: "#241b17",
        mount: "#241b17",
        tint: "#fd9265",
      },
    ],
  },
} as const satisfies Record<string, Template>

export type TemplateId = keyof typeof templates
export const templateIds = Object.keys(templates) as TemplateId[]

export const variantOf = (template: TemplateId, variant: number): Variant =>
  templates[template].variants[variant] ?? templates[template].variants[0]

import type { Page } from "./schema"

/** Invented people and shops. The editor offers them as a start, and the tests draw them in each template. */

const personal: Page = {
  template: "sky",
  variant: 0,
  headings: "template",
  language: "es",
  name: "Alex Rivera",
  bio: "Diseño y programo desde Lisboa. Trabajo con tipografía, herramientas de dibujo y el espacio que queda entre las dos.",
  location: "Lisboa, Portugal",
  email: "alex@example.com",
  seal: "",
  picture: { image: "art/van-gogh", mode: "photo", zoom: 1, x: 50, y: 3 },
  social: {
    instagram: "https://www.instagram.com/",
    x: "https://x.com/",
    youtube: "https://www.youtube.com/",
    github: "https://github.com/",
  },
  blocks: [
    {
      type: "feature",
      id: "obra",
      title: "Obra reciente",
      text: "Imprenta, interacción e identidad, 2021–26.",
      action: "Ver proyectos",
      image: "art/composition-figures",
      url: "",
    },
    {
      type: "projects",
      id: "proyectos",
      heading: "Proyectos",
      items: [
        { id: "p1", title: "Tipos y espacio", detail: "Diseño editorial", image: "art/wendingen" },
        { id: "p2", title: "Manzanas", detail: "Ilustración", image: "art/tree-architecture" },
        { id: "p3", title: "Estudio de un parque", detail: "Color", image: "art/park" },
      ],
    },
    {
      type: "links",
      id: "contacto",
      heading: "Contacto",
      items: [
        { id: "l1", title: "Escríbeme", detail: "alex@example.com", url: "mailto:alex@example.com" },
        { id: "l2", title: "Lista de lecturas", detail: "Are.na", url: "https://www.are.na/" },
      ],
    },
  ],
}

const shop: Page = {
  template: "market",
  variant: 0,
  headings: "template",
  language: "es",
  name: "Casa Mora",
  bio: "Panadería y obrador de mermeladas. Hacemos tandas pequeñas con lo que llega cada semana de la huerta.",
  location: "Girona",
  email: "tienda@example.com",
  seal: "Escríbenos",
  picture: { image: "art/two-pears", mode: "photo", zoom: 1.2, x: 50, y: 60 },
  social: { instagram: "https://www.instagram.com/", whatsapp: "https://wa.me/34600000000" },
  blocks: [
    {
      type: "feature",
      id: "despensa",
      title: "De la despensa",
      text: "Las conservas de este verano, de cerca.",
      action: "Ver la colección",
      image: "art/red-cherries",
      url: "",
    },
    { type: "note", id: "horario", text: "Abrimos de martes a sábado, de 8:00 a 15:00." },
    {
      type: "products",
      id: "estante",
      heading: "En el estante",
      items: [
        {
          id: "c1",
          title: "Mermelada de cereza",
          price: "8 €",
          text: "Tarro de 240 g. Recógelo en la tienda.",
          image: "art/red-cherries",
        },
        {
          id: "c2",
          title: "Mermelada de limón",
          price: "7 €",
          text: "Tarro de 240 g. Recógelo en la tienda.",
          image: "art/lemons",
        },
        {
          id: "c3",
          title: "Pera y jengibre",
          price: "8 €",
          text: "Tarro de 240 g. Recógelo en la tienda.",
          image: "art/two-pears",
        },
      ],
    },
    {
      type: "links",
      id: "visita",
      heading: "Ven a vernos",
      items: [
        { id: "l1", title: "Haz un pedido", detail: "Correo", url: "mailto:tienda@example.com" },
        { id: "l2", title: "Cómo llegar", detail: "Mapa", url: "https://www.openstreetmap.org/search?query=Girona" },
      ],
    },
  ],
}

const event: Page = {
  template: "bill",
  variant: 0,
  headings: "template",
  language: "es",
  name: "Forma Abierta",
  bio: "Una noche de grabado en directo, charlas y sonido en un antiguo cine.",
  location: "Oporto, Portugal",
  email: "hola@example.com",
  seal: "",
  picture: { mode: "photo", zoom: 1, x: 50, y: 50 },
  social: { instagram: "https://www.instagram.com/" },
  blocks: [
    { type: "note", id: "fecha", text: "Viernes, 18 de junio · Puertas a las 18:30" },
    {
      type: "programme",
      id: "programa",
      heading: "Programa",
      date: "18 de junio",
      items: [
        {
          id: "s1",
          time: "19:00",
          title: "Charla de apertura",
          place: "Sala de prensas",
          text: "Cómo un viejo cine se convirtió en un lugar para la imprenta, el sonido y la escena.",
        },
        {
          id: "s2",
          time: "20:15",
          title: "Taller de grabado",
          place: "Estudio A",
          text: "Imprime tu propio cartel a dos tintas. El papel y las tintas están incluidos.",
        },
        {
          id: "s3",
          time: "22:00",
          title: "Sesión de escucha",
          place: "Sala principal",
          text: "Un concierto sentado para voces, percusión y grabaciones de campo.",
        },
      ],
    },
    {
      type: "feature",
      id: "estampas",
      title: "Estampas del festival",
      text: "Tres estampas para una noche en Oporto.",
      action: "Ver las estampas",
      image: "art/political-drama",
      url: "",
    },
    {
      type: "links",
      id: "planes",
      heading: "Prepara tu visita",
      items: [
        { id: "l1", title: "Cómo llegar", detail: "Mapa", url: "https://www.openstreetmap.org/search?query=Porto" },
        { id: "l2", title: "Accesibilidad", detail: "Correo", url: "mailto:hola@example.com" },
      ],
    },
  ],
}

/** Each kind of block at least once. */
const full: Page = {
  template: "garden",
  variant: 0,
  headings: "template",
  language: "es",
  name: "Mira Sol",
  bio: "Dibujo los lugares que visito y convierto mis cuadernos en ediciones pequeñas. Casi siempre me encuentras junto al agua.",
  location: "Oporto, Portugal",
  email: "mira@example.com",
  seal: "Saluda",
  picture: { image: "art/portrait-lady", mode: "photo", zoom: 1, x: 50, y: 21 },
  social: {
    instagram: "https://www.instagram.com/",
    x: "https://x.com/",
    youtube: "https://www.youtube.com/",
    substack: "https://substack.com/",
    github: "https://github.com/",
  },
  blocks: [
    {
      type: "feature",
      id: "obra",
      title: "Portafolio",
      text: "Una selección de estampas y dibujos, 2022–26.",
      action: "Ver la obra",
      image: "art/bridge-argenteuil",
      url: "",
    },
    {
      type: "cards",
      id: "tarjetas",
      items: [
        {
          id: "t1",
          title: "Cartas del estudio",
          text: "Bocetos y notas de campo, dos veces al mes.",
          detail: "Leer en Substack",
          url: "https://substack.com/",
        },
        {
          id: "t2",
          title: "p5.js",
          text: "La biblioteca con la que dibujo en código.",
          detail: "Ver en GitHub",
          url: "https://github.com/processing/p5.js",
        },
      ],
    },
    { type: "note", id: "mesa", text: "Esta semana, en mi mesa, un mapa nuevo del Duero." },
    {
      type: "gallery",
      id: "cosas",
      heading: "Cosas que hago",
      items: [
        {
          id: "g1",
          title: "Películas sobre arte",
          image: "art/venice",
          url: "https://www.youtube.com/@NationalGalleryofArt",
        },
        {
          id: "g2",
          title: "Claro de luna",
          image: "art/flowers-vase",
          url: "https://open.spotify.com/search/Clair%20de%20lune",
        },
        { id: "g3", title: "Luz sobre el agua", image: "art/salt-kettle", url: "" },
        { id: "g4", title: "Recoger flores", image: "art/picking-flowers", url: "" },
      ],
    },
    {
      type: "links",
      id: "otros",
      heading: "En otros sitios",
      items: [
        { id: "l1", title: "Biblioteca visual", detail: "Are.na", url: "https://www.are.na/" },
        { id: "l2", title: "Archivo de arte", detail: "Public Domain Review", url: "https://publicdomainreview.org/" },
        { id: "l3", title: "Escríbeme", detail: "mira@example.com", url: "mailto:mira@example.com" },
      ],
    },
  ],
}

export const examples = {
  personal: { label: "Personal", page: personal },
  shop: { label: "Tienda", page: shop },
  event: { label: "Evento", page: event },
  full: { label: "Completo", page: full },
}
export type ExampleId = keyof typeof examples

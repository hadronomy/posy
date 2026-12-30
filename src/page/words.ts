/** The words that the page itself adds to the content of a person. */
const es = {
  page: "Página",
  social: "Redes sociales",
  sections: "Secciones",
  email: "Correo",
  top: "Volver arriba",
  close: "Cerrar",
  previous: "Imagen anterior",
  next: "Imagen siguiente",
  ask: "Preguntar por la disponibilidad",
  about: (name: string) => `Consulta sobre ${name}`,
  back: "Volver al programa",
}
const en: typeof es = {
  page: "Page",
  social: "Social",
  sections: "Sections",
  email: "Email",
  top: "Back to top",
  close: "Close",
  previous: "Previous image",
  next: "Next image",
  ask: "Ask about availability",
  about: (name) => `Enquiry about ${name}`,
  back: "Back to programme",
}

export const words = { es, en }
export type Words = typeof es

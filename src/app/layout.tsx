import type { Metadata } from "next"
import type { ReactNode } from "react"

import "@/page/fonts.css"
import "@/page/templates.css"
import "@/page/ending.css"
import "@/page/pictures.css"
import "@/page/popups.css"
import "@/page/motion.css"

export const metadata: Metadata = { title: "Posy", formatDetection: { telephone: false } }

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}

import Link from "next/link"

import { Canvas } from "@/page/PageView"
import { examples } from "@/page/examples"

export default function NotFound() {
  return (
    <Canvas page={examples.personal.page}>
      <section className="auth paper">
        <h1>Aquí no hay nada todavía</h1>
        <p className="lede">Esta dirección no tiene ninguna página publicada.</p>
        <Link className="back" href="/">
          Ir al inicio
        </Link>
      </section>
    </Canvas>
  )
}

import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SignInForm } from "@/editor/SignInForm"
import { examples } from "@/page/examples"
import { Canvas, Cover, Portrait } from "@/page/PageView"
import { currentEditor } from "@/server/auth"
import { published } from "@/server/store"

export const dynamic = "force-dynamic"

export const metadata: Metadata = { title: "Acceso al editor", robots: { index: false } }

export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await currentEditor()) redirect("/editar")
  const { error } = await searchParams
  const page = (await published())?.page ?? examples.personal.page
  const sky = page.template === "sky"
  return (
    <Canvas page={page}>
      <section className={sky ? "auth paper" : "auth"} lang="es">
        {sky ? (
          <Portrait picture={page.picture} sky />
        ) : (
          page.template !== "garden" && <Cover page={page} sizes="460px" />
        )}
        <h1>Acceso al editor</h1>
        <p className="lede">
          Inicia sesión para editar la página de <strong>{page.name}</strong>.
        </p>
        <SignInForm failed={Boolean(error)} />
      </section>
    </Canvas>
  )
}

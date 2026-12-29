import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { Editor } from "@/editor/Editor"
import { currentEditor } from "@/server/auth"
import { published } from "@/server/store"

export const dynamic = "force-dynamic"

export const metadata: Metadata = { title: "Editar página", robots: { index: false } }

export default async function Edit() {
  const editor = await currentEditor()
  if (!editor) redirect("/acceso")
  return <Editor published={await published()} person={editor.name} />
}

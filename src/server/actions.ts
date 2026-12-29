"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { Page } from "@/page/schema"

import { auth, currentEditor, provider } from "./auth"
import { publish, type Published } from "./store"

export async function signIn() {
  const { url } = await auth().api.signInSocial({
    body: { provider, callbackURL: "/editar", errorCallbackURL: "/acceso" },
    headers: await headers(),
  })
  if (!url) throw new Error("The provider gave no address for the sign-in.")
  redirect(url)
}

export async function signOut() {
  await auth().api.signOut({ headers: await headers() })
  redirect("/acceso")
}

export type PublishResult =
  | { readonly status: "published"; readonly version: string }
  | { readonly status: "newer"; readonly newer: Published }
  | { readonly status: "signed-out" }

export async function publishPage(page: Page, base: string | null): Promise<PublishResult> {
  if (!(await currentEditor())) return { status: "signed-out" }
  // The editor showed the messages before. Here a wrong page is a fault of the program.
  const result = await publish(Page.parse(page), base)
  return "newer" in result ? { status: "newer", newer: result.newer } : { status: "published", version: result.version }
}

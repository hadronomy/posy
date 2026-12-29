"use client"

import Link from "next/link"
import { useFormStatus } from "react-dom"

import { Icon, PocketIdMark } from "@/page/marks"
import { signIn } from "@/server/actions"

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="primary" aria-busy={pending} disabled={pending}>
      <PocketIdMark />
      <span>{pending ? "Abriendo Pocket ID…" : "Entrar con Pocket ID"}</span>
    </button>
  )
}

export function SignInForm({ failed }: { failed: boolean }) {
  return (
    <>
      {failed && (
        <p className="hint" role="alert">
          No pudimos iniciar la sesión. Inténtalo de nuevo. Si no funciona, pide acceso a un administrador.
        </p>
      )}
      <form action={signIn}>
        <Submit />
      </form>
      <Link className="back" href="/">
        Ver la página
        <Icon name="out" />
      </Link>
    </>
  )
}

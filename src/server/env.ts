import "server-only"
import { z } from "zod"

const required = z.string().trim().min(1)
const Env = z.object({
  /** The address of the page, without a slash at the end. */
  PUBLIC_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
  /** Encrypts the session cookie. */
  AUTH_SECRET: required.min(32),
  OIDC_ISSUER: z.url().transform((url) => url.replace(/\/+$/, "")),
  OIDC_CLIENT_ID: required,
  OIDC_CLIENT_SECRET: required,
  POSY_DATA_DIR: required.default(".data"),
})
export type Env = z.infer<typeof Env>

let current: Env | undefined

/** The build has no settings, so nothing reads them before the first request or the start of the server. */
export function env(): Env {
  if (current) return current
  const parsed = Env.safeParse(process.env)
  if (!parsed.success) throw new Error(`The settings are not complete.\n${z.prettifyError(parsed.error)}`)
  current = parsed.data
  return current
}

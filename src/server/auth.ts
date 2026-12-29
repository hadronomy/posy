import "server-only"
import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { genericOAuth } from "better-auth/plugins/generic-oauth"
import { headers } from "next/headers"

import { env } from "./env"

export const provider = "oidc"
/** A person who loses the access to the page keeps an open session for this time at most. */
const session = 8 * 60 * 60

function create() {
  const { AUTH_SECRET, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, OIDC_ISSUER, PUBLIC_URL } = env()
  return betterAuth({
    appName: "Posy",
    baseURL: PUBLIC_URL,
    secret: AUTH_SECRET,
    // There is no database: the encrypted cookie is the session, and the provider has the people.
    session: { expiresIn: session, cookieCache: { enabled: true, strategy: "jwe", maxAge: session } },
    telemetry: { enabled: false },
    plugins: [
      genericOAuth({
        config: [
          {
            // The provider decides who can edit. All of them edit the same page.
            providerId: provider,
            clientId: OIDC_CLIENT_ID,
            clientSecret: OIDC_CLIENT_SECRET,
            discoveryUrl: `${OIDC_ISSUER}/.well-known/openid-configuration`,
            requireIdTokenVerification: true,
            scopes: ["openid", "profile", "email"],
            // To leave the editor must not end the session of every other program.
            disableProviderLogout: true,
          },
        ],
      }),
      nextCookies(),
    ],
  })
}

let instance: ReturnType<typeof create> | undefined
export const auth = () => (instance ??= create())

/** The person at the editor, or `null`. */
export async function currentEditor() {
  const found = await auth().api.getSession({ headers: await headers() })
  return found ? { name: found.user.name } : null
}

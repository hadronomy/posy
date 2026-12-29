import { exportJWK, generateKeyPair, SignJWT } from "jose"
import { randomUUID } from "node:crypto"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { text } from "node:stream/consumers"

/** An OpenID provider that lets everybody in at once, or refuses everybody. */
export async function startProvider() {
  const { privateKey, publicKey } = await generateKeyPair("RS256")
  const key = { ...(await exportJWK(publicKey)), kid: "test", alg: "RS256", use: "sig" }
  const codes = new Map<string, URLSearchParams>()
  const state = { refuse: false }
  const person = { sub: "alice", name: "Alice Test", email: "alice@example.com", email_verified: true }
  let issuer = ""

  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", issuer)
    const json = (body: unknown) => response.setHeader("content-type", "application/json").end(JSON.stringify(body))
    if (url.pathname === "/.well-known/openid-configuration")
      return json({
        issuer,
        authorization_endpoint: `${issuer}/authorize`,
        token_endpoint: `${issuer}/token`,
        userinfo_endpoint: `${issuer}/userinfo`,
        jwks_uri: `${issuer}/jwks`,
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
      })
    if (url.pathname === "/jwks") return json({ keys: [key] })
    if (url.pathname === "/userinfo") return json(person)
    if (url.pathname === "/authorize") {
      const back = new URL(url.searchParams.get("redirect_uri") ?? "")
      const code = randomUUID()
      codes.set(code, url.searchParams)
      if (state.refuse) back.searchParams.set("error", "access_denied")
      else back.searchParams.set("code", code)
      back.searchParams.set("state", url.searchParams.get("state") ?? "")
      return response.writeHead(302, { location: back.href }).end()
    }
    const asked = codes.get(new URLSearchParams(await text(request)).get("code") ?? "")
    if (!asked) return response.writeHead(400).end()
    const nonce = asked.get("nonce")
    const token = await new SignJWT({ ...person, ...(nonce && { nonce }) })
      .setProtectedHeader({ alg: "RS256", kid: "test" })
      .setIssuer(issuer)
      .setAudience(asked.get("client_id") ?? "")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey)
    return json({ access_token: randomUUID(), token_type: "Bearer", expires_in: 3600, id_token: token })
  })
  await new Promise<void>((ready) => server.listen(0, "localhost", ready))
  issuer = `http://localhost:${(server.address() as AddressInfo).port}`
  return { issuer, state, stop: () => server.close() }
}

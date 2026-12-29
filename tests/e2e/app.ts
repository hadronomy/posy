import { test as base, type Page as Browser } from "@playwright/test"
import { spawn } from "node:child_process"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { createServer } from "node:net"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import path from "node:path"

import type { Page } from "@/page/schema"

import { startProvider } from "./provider"

interface App {
  readonly url: string
  /** Makes `page` the published one, as if somebody published it before. `null` removes every page. */
  readonly put: (page: Page | null) => Promise<void>
  readonly refuse: (refuse: boolean) => void
}

const freePort = () =>
  new Promise<number>((done) => {
    const probe = createServer().listen(0, () => {
      const { port } = probe.address() as AddressInfo
      probe.close(() => done(port))
    })
  })

/** Starts the image in `POSY_IMAGE`, with the limits that it has in a cluster, or the build if there is no image. */
function start(data: string, settings: Record<string, string>) {
  const image = process.env.POSY_IMAGE
  if (!image)
    return spawn("node", [".next/standalone/server.js"], {
      stdio: ["ignore", "ignore", "inherit"],
      env: { ...settings, NODE_ENV: "production", PATH: process.env.PATH, POSY_DATA_DIR: data },
    })
  const limits = ["--read-only", "--tmpfs=/tmp", "--cap-drop=ALL", "--security-opt=no-new-privileges"]
  // The tests write pages into the same directory, so the image runs as their user.
  const access = ["--network=host", `--user=${process.getuid?.()}:${process.getgid?.()}`, `--volume=${data}:/data`]
  const values = Object.entries(settings).map(([key, value]) => `--env=${key}=${value}`)
  return spawn("docker", ["run", "--rm", "--init", ...limits, ...access, ...values, image], {
    stdio: ["ignore", "ignore", "inherit"],
  })
}

/** Each worker has its own server, data and provider, so the tests of two workers never meet. */
export const test = base.extend<object, { app: App }>({
  app: [
    // oxlint-disable-next-line no-empty-pattern -- Playwright reads the names here
    async ({}, use) => {
      const provider = await startProvider()
      const data = await mkdtemp(path.join(tmpdir(), "posy-e2e-"))
      const port = await freePort()
      const url = `http://localhost:${port}`
      const server = start(data, {
        PORT: String(port),
        HOSTNAME: "localhost",
        PUBLIC_URL: url,
        AUTH_SECRET: "only-for-the-tests-0123456789abcdef",
        OIDC_ISSUER: provider.issuer,
        OIDC_CLIENT_ID: "posy",
        OIDC_CLIENT_SECRET: "only-for-the-tests",
      })
      await base.expect
        .poll(
          () =>
            fetch(`${url}/api/health`)
              .then((r) => r.ok)
              .catch(() => false),
          { timeout: 20_000 },
        )
        .toBe(true)
      let count = 0
      await use({
        url,
        refuse: (refuse) => (provider.state.refuse = refuse),
        put: async (page) => {
          const pages = path.join(data, "pages")
          await rm(pages, { recursive: true, force: true })
          if (!page) return
          await mkdir(pages, { recursive: true })
          const version = `2026-01-01T00-00-${String(count++ % 60).padStart(2, "0")}.000Z`
          await writeFile(path.join(pages, `${version}.json`), JSON.stringify(page))
        },
      })
      server.kill()
      provider.stop()
      await rm(data, { recursive: true, force: true })
    },
    { scope: "worker", timeout: 30_000 },
  ],
  baseURL: ({ app }, use) => use(app.url),
  page: async ({ page }, use) => {
    const faults: string[] = []
    page.on("pageerror", (error) => faults.push(String(error)))
    page.on("console", (message) => message.type() === "error" && faults.push(message.text()))
    await use(page)
    // The trace of Playwright fetches the preview of an upload, and the policy of the page refuses that.
    base.expect(faults.filter((fault) => !/status of (401|404|415)|Connecting to 'blob:/.test(fault))).toEqual([])
  },
})
export { expect } from "@playwright/test"

export async function signIn(page: Browser) {
  await page.goto("/acceso")
  await page.getByRole("button", { name: "Entrar con Pocket ID" }).click()
  await page.waitForURL("**/editar")
}

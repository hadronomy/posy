import type { Network } from "./schema"

const linkSchemes = ["https:", "http:", "mailto:", "tel:"]
export function isLink(value: string): boolean {
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value) || /^tel:\+?[\d ()-]{3,}$/i.test(value)) return true
  if (!/^https?:\/\/[^\s/]+/i.test(value)) return false
  return URL.canParse(value) && linkSchemes.includes(new URL(value).protocol)
}

const hosts: ReadonlyArray<readonly [RegExp, Network]> = [
  [/(^|\.)substack\.com$/, "substack"],
  [/(^|\.)github\.com$/, "github"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)facebook\.com$/, "facebook"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/^(wa\.me|(.+\.)?whatsapp\.com)$/, "whatsapp"],
  [/^(www\.)?(x|twitter)\.com$/, "x"],
]
export const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).hostname : "")
export const networkOf = (url: string) => hosts.find(([host]) => host.test(hostOf(url)))?.[1]

/**
 * Gives the full address for what a person types: `example.com`, an email address or a telephone number.
 * A text that is none of these comes back without a change, and the schema refuses it.
 */
export function toLink(typed: string): string {
  const text = typed.trim()
  if (isLink(text)) return text
  if (/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(text)) return `mailto:${text}`
  if (/^\+?[\d ().-]{7,}$/.test(text)) return `tel:${text.replaceAll(/[ ().-]/g, "")}`
  if (/^([\w-]+\.)+[a-z]{2,}(:\d+)?([/?#]\S*)?$/i.test(text)) return `https://${text}`
  return text
}

const profiles: Readonly<Record<Network, (name: string) => string>> = {
  instagram: (name) => `https://www.instagram.com/${name}`,
  facebook: (name) => `https://www.facebook.com/${name}`,
  whatsapp: (number) => `https://wa.me/${number}`,
  tiktok: (name) => `https://www.tiktok.com/@${name}`,
  x: (name) => `https://x.com/${name}`,
  youtube: (name) => `https://www.youtube.com/@${name}`,
  substack: (name) => `https://${name}.substack.com`,
  github: (name) => `https://github.com/${name}`,
}

/** The address of a profile, from the name of the account or from a telephone number for WhatsApp. */
export function toProfile(network: Network, typed: string): string {
  const text = typed.trim()
  if (network === "whatsapp" && /^\+?[\d ().-]{7,}$/.test(text)) {
    const digits = text.replaceAll(/\D/g, "").replace(/^00/, "")
    // WhatsApp needs the code of the country, and a mobile number of Spain has nine digits without it.
    return profiles.whatsapp(/^[67]\d{8}$/.test(digits) ? `34${digits}` : digits)
  }
  const name = text.replace(/^@/, "")
  if (network !== "whatsapp" && /^[\w.-]+$/.test(name) && (text.startsWith("@") || !name.includes(".")))
    return profiles[network](name)
  return toLink(text)
}

/** The short text of an address, such as `@mora` or `example.com`. Typed again, it gives the same address. */
export function shortOf(url: string, network?: Network): string {
  const complete = (text: string) => (network ? toProfile(network, text) : toLink(text))
  const plain = url.replace(/^(https:\/\/|mailto:|tel:)/i, "")
  const account = plain.split("/").at(-1)?.replace(/^@/, "")
  const accounts = network ? [`@${account}`, `+${account}`, `@${plain.split(".")[0]}`] : []
  return [...accounts, plain].find((text) => complete(text) === url) ?? url
}

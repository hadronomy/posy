import { Call02Icon, Globe02Icon, Link01Icon, Mail01Icon } from "@hugeicons/core-free-icons"

import { Glyph } from "@/page/Glyph"
import { networkOf } from "@/page/links"
import { NetworkIcon } from "@/page/marks"

/** Says what an address is: a network, a web, an email address or a telephone number. */
export function LinkSign({ url }: { url: string }) {
  const network = networkOf(url)
  const kind = network ?? /^(https?|mailto|tel):/i.exec(url)?.[1]?.toLowerCase().replace("https", "http") ?? "none"
  const icon = { http: Globe02Icon, mailto: Mail01Icon, tel: Call02Icon }[kind]
  return (
    <span className="linkSign" data-kind={kind} aria-hidden="true">
      <span key={kind}>{network ? <NetworkIcon network={network} /> : <Glyph icon={icon ?? Link01Icon} />}</span>
    </span>
  )
}

"use client"

import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react"

import { Cards, Feature, Note, Section, type BlockContext, type Popup } from "./Blocks"
import type { Emojis } from "./emoji"
import { Ending, Near } from "./Ending"
import { imageSources } from "./images"
import { Icon, NetworkIcon, Seal } from "./marks"
import { useMotion } from "./motion"
import { Prose } from "./Prose"
import { Print } from "./Print"
import { networkIds, networks, type Block, type Page, type Picture } from "./schema"
import { variantOf, type Variant } from "./templates"
import { EmojiContext, Text } from "./Text"
import { Viewer } from "./Viewer"
import { words } from "./words"

const channel = (color: string, at: number) => parseInt(color.slice(at, at + 2), 16) / 255

/** Maps the dark parts of a picture to the ink and the light parts to the paper, for the template Two inks. */
function TwoInks({ ink, paper }: { ink: string; paper: string }) {
  const table = (at: number) => {
    const dark = channel(ink, at)
    const light = channel(paper, at)
    return [dark, dark, dark + (light - dark) * 0.16, dark + (light - dark) * 0.84, light, light].join(" ")
  }
  return (
    <svg aria-hidden="true" style={{ position: "absolute", width: 0, height: 0 }}>
      <filter id="duo" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={table(1)} />
          <feFuncG type="table" tableValues={table(3)} />
          <feFuncB type="table" tableValues={table(5)} />
        </feComponentTransfer>
      </filter>
    </svg>
  )
}

export function framing(picture: Picture): CSSProperties {
  if (picture.mode === "logo") return {}
  const origin = `${picture.x}% ${picture.y}%`
  return { objectPosition: origin, transformOrigin: origin, transform: `scale(${picture.zoom})` }
}

export function Portrait({ picture, sky }: { picture: Picture; sky: boolean }) {
  if (!picture.image) return null
  const image = (
    <img alt="" draggable={false} style={framing(picture)} {...imageSources(picture.image, sky ? "360px" : "160px")} />
  )
  if (!sky)
    return (
      <span className={`avatar ${picture.mode}`} data-part="picture">
        {image}
      </span>
    )
  if (picture.mode === "stamp")
    return (
      <div className="postage" data-part="picture">
        <span className="avatar">{image}</span>
        <svg
          viewBox="0 0 106 54"
          className="cancel"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          {Array.from({ length: 5 }, (_, line) => (
            <path key={line} d={`M1 ${6 + line * 9}c24-14 40 14 64 0s30-5 40-5`} />
          ))}
        </svg>
      </div>
    )
  return (
    <span className={`portrait ${picture.mode}`} data-part="picture">
      <span className="crop">{image}</span>
    </span>
  )
}

function Social({ page }: { page: Page }) {
  const word = words[page.language]
  const links = networkIds.flatMap((network): Array<{ key: string; url: string; label: string; icon: ReactNode }> => {
    const url = page.social[network]
    return url ? [{ key: network, url, label: networks[network], icon: <NetworkIcon network={network} /> }] : []
  })
  if (page.email)
    links.push({ key: "email", url: `mailto:${page.email}`, label: word.email, icon: <Icon name="email" /> })
  if (!links.length) return null
  return (
    <nav className="net" aria-label={word.social} data-part="social">
      {links.map(({ key, url, label, icon }) => (
        <a
          key={key}
          href={url}
          aria-label={label}
          {...(url.startsWith("http") && { target: "_blank", rel: "me noopener" })}
        >
          {icon}
          <span aria-hidden="true" className="tip">
            {label}
          </span>
        </a>
      ))}
    </nav>
  )
}

function Header({ page, children }: { page: Page; children?: ReactNode }) {
  const sky = page.template === "sky"
  return (
    <header className={sky ? "paper" : undefined} data-part="profile">
      <div className="person">
        <Portrait picture={page.picture} sky={sky} />
        <div>
          <h1 className={page.name.length > 14 ? "long" : undefined}>
            <Text>{page.name}</Text>
          </h1>
          {page.location && (
            <p className="place">
              <Icon name="place" />
              <Text>{page.location}</Text>
            </p>
          )}
        </div>
        {page.seal && page.email && <Seal text={page.seal} email={page.email} template={page.template} />}
      </div>
      <div className="about">
        {page.bio && (
          <div className="bio prose">
            <Prose>{page.bio}</Prose>
          </div>
        )}
        <Social page={page} />
      </div>
      {children}
    </header>
  )
}

export function Cover({ page, sizes }: { page: Page; sizes: string }) {
  return (
    <div className="cover" data-part="design">
      <span className="picture">
        <Print image={page.cover ?? variantOf(page.template, page.variant).art} sizes={sizes} />
      </span>
    </div>
  )
}

/** The colors of a template, for its CSS. */
export const colors = ({ ink, soft, paper, accent, mount, tint }: Variant) =>
  ({
    "--ink": ink,
    "--soft": soft,
    "--paper": paper,
    "--accent": accent,
    "--mount": mount,
    "--tint": tint,
  }) as CSSProperties

/** The surface of a template: its colors, its background and the space for the content. */
export function Canvas({
  page,
  framed = false,
  overlay,
  children,
  onClickCapture,
}: {
  page: Page
  /** The editor shows the page in a box with its own scroll. A visitor gets the whole window. */
  framed?: boolean
  overlay?: ReactNode
  children: ReactNode
  onClickCapture?: (event: MouseEvent<HTMLElement>) => void
}) {
  const variant = variantOf(page.template, page.variant)
  const plain = page.headings === "plain"
  const view = useRef<HTMLDivElement>(null)
  useMotion(view)
  return (
    <div
      id="view"
      ref={view}
      className={plain ? `${page.template} plain` : page.template}
      data-framed={framed || undefined}
      lang={page.language}
      style={colors(variant)}
    >
      {!framed && <style>{`html{background:${page.template === "sky" ? variant.mount : variant.paper}}`}</style>}
      {page.template === "sky" && (
        <div className="skyline" aria-hidden="true">
          <img alt="" fetchPriority="high" {...imageSources(page.cover ?? variant.art, "max(100vw, 170vh)")} />
        </div>
      )}
      <div id="stage" className={onClickCapture && "inspect"} onClickCapture={onClickCapture}>
        {page.template === "inks" && <TwoInks ink={variant.ink} paper={variant.paper} />}
        <main className="spread" id="top" tabIndex={-1}>
          {page.template === "garden" && (
            <aside className="art paper">
              <Cover page={page} sizes="(max-width: 675px) 100vw, 42vw" />
            </aside>
          )}
          <div className="sheet">{children}</div>
        </main>
      </div>
      {overlay}
    </div>
  )
}

/** The page of a person, the same for a visitor and in the editor. */
export function PageView({
  page,
  emojis,
  framed,
  onSelect,
}: {
  page: Page
  emojis: Emojis
  framed?: boolean
  /** The editor gets the part under the pointer, and the page itself then does nothing. */
  onSelect?: (part: string, item: string | undefined) => void
}) {
  const [popup, setPopup] = useState<Popup | null>(null)
  const [isOpen, setOpen] = useState(false)
  const trigger = useRef<HTMLElement | null>(null)
  const word = words[page.language]
  const context: BlockContext = {
    template: page.template,
    plain: page.headings === "plain",
    open: (next, element) => {
      trigger.current = element
      setPopup(next)
      setOpen(true)
    },
  }

  const blocks = page.blocks.filter((block) => !block.hidden)
  const [first, second] = blocks
  const headings = blocks.filter((block) => "heading" in block)

  const draw = (block: Block) => {
    if (block.type === "feature") return <Feature key={block.id} block={block} context={context} />
    if (block.type === "note") return <Note key={block.id} block={block} context={context} />
    if (block.type === "cards") return <Cards key={block.id} block={block} context={context} />
    return <Section key={block.id} block={block} index={headings.indexOf(block)} context={context} />
  }

  // A wide Sky puts the profile beside the first two blocks, and a bill has its date above the name.
  const besideProfile = page.template === "sky" && first?.type === "feature" && second?.type === "cards"
  const dateFirst = page.template === "bill" && first?.type === "note"
  const flow = blocks.slice(besideProfile ? 2 : dateFirst ? 1 : 0)
  const wide = "(max-width: 700px) 100vw, 1200px"

  const select = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement
    event.preventDefault()
    event.stopPropagation()
    const part = target.closest<HTMLElement>("[data-part]")?.dataset.part
    if (part) onSelect?.(part, target.closest<HTMLElement>("[data-item]")?.dataset.item)
  }

  return (
    <EmojiContext value={emojis}>
      <Canvas
        page={page}
        {...(framed && { framed })}
        {...(onSelect && { onClickCapture: select })}
        overlay={
          <>
            {page.ending === "near" && <Near word={word} />}
            <Viewer
              page={page}
              popup={popup}
              open={isOpen}
              close={() => setOpen(false)}
              trigger={trigger}
              word={word}
            />
          </>
        }
      >
        {page.template === "market" && <div className="awning" aria-hidden="true" />}
        {besideProfile && (
          <div className="skytop">
            <Header page={page} />
            {draw(first)}
            {draw(second)}
          </div>
        )}
        {dateFirst && draw(first)}
        {page.template === "bill" && (
          <div className="billtop">
            <Header page={page} />
            <Cover page={page} sizes="40vw" />
          </div>
        )}
        {page.template !== "bill" && !besideProfile && (
          <Header page={page}>
            {page.template === "index" && headings.length > 1 && (
              <nav className="local" aria-label={word.sections}>
                {headings.map((block) => (
                  <a key={block.id} href={`#${block.id}`}>
                    <Text>{block.heading}</Text>
                    <Icon name="down" />
                  </a>
                ))}
              </nav>
            )}
          </Header>
        )}
        {page.template === "inks" && <Cover page={page} sizes={wide} />}
        <div className="flow">
          {flow.map(draw)}
          <Ending page={page} word={word} frame={framing(page.picture)} />
        </div>
      </Canvas>
    </EmojiContext>
  )
}

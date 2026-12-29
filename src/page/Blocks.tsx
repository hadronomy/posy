import type { ReactNode } from "react"

import { Icon, NetworkIcon, PlayIcon, Sign } from "./marks"
import { imageSources } from "./images"
import type { Block, BlockOf, ImageRef, Network } from "./schema"
import type { TemplateId } from "./templates"

import { Text } from "./Text"

/** What a press on a block can open over the page. */
export type Popup =
  | { readonly kind: "photo"; readonly id: string }
  | { readonly kind: "product"; readonly item: BlockOf<"products">["items"][number] }
  | { readonly kind: "slot"; readonly item: BlockOf<"programme">["items"][number]; readonly date: string }

export interface BlockContext {
  readonly template: TemplateId
  readonly plain: boolean
  /** Opens a popup. The focus goes back to `trigger` after it. */
  readonly open: (popup: Popup, trigger: HTMLElement) => void
}

export function Picture({ image, sizes = "(max-width: 700px) 92vw, 640px" }: { image: ImageRef; sizes?: string }) {
  return <img alt="" className="print" loading="lazy" decoding="async" {...imageSources(image, sizes)} />
}

const visible = <Item extends { readonly hidden?: boolean | undefined }>(items: ReadonlyArray<Item>) =>
  items.filter((item) => !item.hidden)

function Link({
  url,
  children,
  ...rest
}: {
  url: string
  className: string
  children: ReactNode
  "data-item"?: string
  "data-part"?: string
}) {
  const web = /^https?:/i.test(url)
  return (
    <a href={url || undefined} {...(web && { target: "_blank", rel: "noopener" })} {...rest}>
      {children}
    </a>
  )
}

const LinkIcon = ({ url }: { url: string }) => (
  <Icon name={url.startsWith("mailto:") ? "email" : url.startsWith("tel:") ? "phone" : "out"} />
)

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
const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).hostname : "")
const networkOf = (url: string) => hosts.find(([host]) => host.test(hostOf(url)))?.[1]

const players: ReadonlyArray<readonly [RegExp, string]> = [
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)spotify\.com$/, "Spotify"],
  [/(^|\.)vimeo\.com$/, "Vimeo"],
  [/(^|\.)soundcloud\.com$/, "SoundCloud"],
]

export function Feature({
  block,
  context,
  action,
}: {
  block: BlockOf<"feature">
  context: BlockContext
  action?: string
}) {
  const inside = (
    <>
      <span className="thumb">
        <Picture image={block.image} />
      </span>
      <span className="copy">
        <span className="type">
          <Text>{block.title}</Text>
        </span>
        {block.text && (
          <span className="desc">
            <Text>{block.text}</Text>
          </span>
        )}
        <span className="jump">
          <Text>{action ?? block.action}</Text>
          <Icon name={block.url ? "out" : "right"} />
        </span>
      </span>
    </>
  )
  const long = block.title.length + block.text.length > 120
  const className = `feature${context.template === "sky" ? " paper" : ""}${long ? " long" : ""}`
  if (block.url)
    return (
      <Link url={block.url} className={className} data-part={block.id}>
        {inside}
      </Link>
    )
  return (
    <button
      type="button"
      className={className}
      data-part={block.id}
      onClick={(event) => context.open({ kind: "photo", id: block.id }, event.currentTarget)}
    >
      {inside}
    </button>
  )
}

export function Note({ block, context }: { block: BlockOf<"note">; context: BlockContext }) {
  return (
    <aside className={`note${context.template === "sky" ? " paper" : ""}`} data-part={block.id}>
      {(context.template === "garden" || context.template === "inks") && (
        <svg viewBox="20 20 60 60" aria-hidden="true">
          <Sign template={context.template} />
        </svg>
      )}
      <p>
        <Text>{block.text}</Text>
      </p>
    </aside>
  )
}

export function Cards({ block, context }: { block: BlockOf<"cards">; context: BlockContext }) {
  return (
    <div className="pair" data-part={block.id}>
      {visible(block.items).map((item) => {
        const network = networkOf(item.url)
        return (
          <Link
            key={item.id}
            url={item.url}
            className={`mini${context.template === "sky" ? " paper" : ""}`}
            data-item={item.id}
          >
            <span className="line">
              {network ? <NetworkIcon network={network} /> : <LinkIcon url={item.url} />}
              {network && <Icon name="out" />}
            </span>
            <span className="copy">
              <span className="type">
                <Text>{item.title}</Text>
              </span>
              {item.text && (
                <span className="desc">
                  <Text>{item.text}</Text>
                </span>
              )}
            </span>
            {item.detail && (
              <small>
                <Text>{item.detail}</Text>
              </small>
            )}
          </Link>
        )
      })}
    </div>
  )
}

function Heading({
  text,
  index,
  total,
  context,
}: {
  text: string
  index: number
  total: number
  context: BlockContext
}) {
  const { template, plain } = context
  return (
    <h2>
      {!plain && template === "garden" && (
        <svg aria-hidden="true" viewBox="20 20 60 60">
          <Sign template="garden" />
        </svg>
      )}
      {!plain && template === "index" && (
        <span className="serial" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
      <span>
        <Text>{text}</Text>
      </span>
      {!plain && template === "index" && <sup aria-hidden="true">{total}</sup>}
    </h2>
  )
}

function Items({
  block,
  context,
}: {
  block: Exclude<Block, BlockOf<"feature" | "note" | "cards">>
  context: BlockContext
}) {
  switch (block.type) {
    case "links":
      return visible(block.items).map((item) => (
        <Link key={item.id} url={item.url} className="row" data-item={item.id}>
          <span>
            <Text>{item.title}</Text>
          </span>
          {item.detail && (
            <small>
              <Text>{item.detail}</Text>
            </small>
          )}
          <LinkIcon url={item.url} />
        </Link>
      ))
    case "projects":
      return visible(block.items).map((item) => (
        <button
          type="button"
          key={item.id}
          className="row project"
          data-item={item.id}
          onClick={(event) => context.open({ kind: "photo", id: item.id }, event.currentTarget)}
        >
          <span className="thumb">
            <Picture image={item.image} sizes="100px" />
          </span>
          <span>
            <Text>{item.title}</Text>
          </span>
          {item.detail && (
            <small>
              <Text>{item.detail}</Text>
            </small>
          )}
          <Icon name="right" />
        </button>
      ))
    case "programme":
      return visible(block.items).map((item) => (
        <button
          type="button"
          key={item.id}
          className="row slot"
          data-item={item.id}
          onClick={(event) => context.open({ kind: "slot", item, date: block.date }, event.currentTarget)}
        >
          <time>
            <Text>{item.time}</Text>
          </time>
          <span>
            <Text>{item.title}</Text>
          </span>
          {item.place && (
            <small>
              <Text>{item.place}</Text>
            </small>
          )}
          <Icon name="right" />
        </button>
      ))
    case "products":
      return (
        <div className="products">
          {visible(block.items).map((item) => (
            <button
              type="button"
              key={item.id}
              data-item={item.id}
              onClick={(event) => context.open({ kind: "product", item }, event.currentTarget)}
            >
              <span className="thumb">
                <Picture image={item.image} sizes="(max-width: 530px) 80px, 300px" />
              </span>
              <span className="itemline">
                <span>
                  <Text>{item.title}</Text>
                </span>
                {item.price && (
                  <b>
                    <Text>{item.price}</Text>
                  </b>
                )}
              </span>
            </button>
          ))}
        </div>
      )
    case "gallery":
      return (
        <div className="tiles">
          {visible(block.items).map((item) => {
            const player = players.find(([host]) => host.test(hostOf(item.url)))?.[1]
            return item.url ? (
              <Link key={item.id} url={item.url} className="tile" data-item={item.id}>
                <span className="thumb">
                  <Picture image={item.image} />
                  {player && (
                    <span className="player">
                      <PlayIcon />
                      {player}
                    </span>
                  )}
                </span>
                <span className="line">
                  <span className="type">
                    <Text>{item.title}</Text>
                  </span>
                  <Icon name="out" />
                </span>
              </Link>
            ) : (
              <button
                type="button"
                key={item.id}
                className="tile photo"
                data-item={item.id}
                onClick={(event) => context.open({ kind: "photo", id: item.id }, event.currentTarget)}
              >
                <span className="thumb">
                  <Picture image={item.image} />
                </span>
                <span className="line">
                  <span className="caption">
                    <Text>{item.title}</Text>
                  </span>
                  <Icon name="zoom" />
                </span>
              </button>
            )
          })}
        </div>
      )
  }
}

export function Section({
  block,
  index,
  context,
}: {
  block: Exclude<Block, BlockOf<"feature" | "note" | "cards">>
  index: number
  context: BlockContext
}) {
  const rows = block.type === "links" || block.type === "projects" || block.type === "programme"
  return (
    <section className="group" id={block.id} data-part={block.id}>
      <Heading
        text={block.heading}
        index={index}
        total={block.items.filter((item) => !item.hidden).length}
        context={context}
      />
      <div className={rows ? "body rows" : "body"}>
        <Items block={block} context={context} />
      </div>
    </section>
  )
}

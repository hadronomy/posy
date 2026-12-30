import { useEffect, useRef, useState, type CSSProperties } from "react"

import type { BlockContext } from "./Blocks"
import { Icon } from "./marks"
import { Print } from "./Print"
import type { BlockOf, Look } from "./schema"
import type { TemplateId } from "./templates"
import { Text } from "./Text"

type Block = BlockOf<"projects">

/** The form of a list with pictures. Without a choice, the template decides. */
export const lookOf = (block: Block, template: TemplateId): Look =>
  block.look ?? (template === "sky" ? "window" : "list")

const sizes: Readonly<Record<Look, string>> = {
  window: "130px",
  prints: "130px",
  mosaic: "(max-width: 600px) 92vw, 520px",
  list: "120px",
}

/** A pointer on its way to the large picture crosses other rows, and it must not change that picture. */
const rest = 80

export function Pictures({ block, context }: { block: Block; context: BlockContext }) {
  const items = block.items.filter((item) => !item.hidden)
  const look = lookOf(block, context.template)
  const [touched, touch] = useState<string>()
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(wait.current), [])
  // The editor can hide or remove the item that the person touched last.
  const front = items.find((item) => item.id === touched) ?? items[0]
  return (
    <div className="shelf">
      <div className="body rows pictures" data-look={look} style={{ "--rows": items.length } as CSSProperties}>
        {look === "window" && front && (
          // Each row opens the same picture, so a keyboard and a screen reader do not need this button.
          <button
            type="button"
            className="window"
            tabIndex={-1}
            aria-hidden="true"
            data-item={front.id}
            onClick={(event) => {
              const row = event.currentTarget.parentElement?.querySelector<HTMLElement>(".row[data-front]")
              context.open({ kind: "photo", id: front.id }, row ?? event.currentTarget)
            }}
          >
            {items.map((item) => (
              <span key={item.id} data-front={item === front || undefined}>
                <Print image={item.image} sizes="(max-width: 600px) 1px, 560px" />
              </span>
            ))}
          </button>
        )}
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            className="row project"
            data-item={item.id}
            data-front={item === front || undefined}
            onPointerEnter={() => {
              wait.current = setTimeout(touch, rest, item.id)
            }}
            onPointerLeave={() => clearTimeout(wait.current)}
            onFocus={() => touch(item.id)}
            onClick={(event) => context.open({ kind: "photo", id: item.id }, event.currentTarget)}
          >
            <span className="thumb">
              <Print image={item.image} sizes={sizes[look]} />
            </span>
            <span className="words">
              <span className={look === "list" ? undefined : "type"}>
                <Text>{item.title}</Text>
              </span>
              {item.detail && (
                <small>
                  <Text>{item.detail}</Text>
                </small>
              )}
            </span>
            <Icon name="right" />
          </button>
        ))}
      </div>
    </div>
  )
}

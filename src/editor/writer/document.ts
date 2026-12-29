import type { JSONContent } from "@tiptap/core"

import { readProse, writeProse, type Line, type LineKind, type Run } from "@/page/markup"

const lists: Readonly<Record<string, LineKind>> = { bulletList: "bullet", orderedList: "number" }
const names = { bullet: "bulletList", number: "orderedList" } as const

const paragraph = (runs: ReadonlyArray<Run>): JSONContent => ({
  type: "paragraph",
  content: runs.map(({ text, bold, italic, url }) => ({
    type: "text",
    text,
    marks: [
      ...(bold ? [{ type: "bold" }] : []),
      ...(italic ? [{ type: "italic" }] : []),
      ...(url ? [{ type: "link", attrs: { href: url } }] : []),
    ],
  })),
})

/** The text of a field as a document of the writer. */
export function toDocument(source: string): JSONContent {
  const content: JSONContent[] = []
  for (const { kind, runs } of readProse(source)) {
    if (kind === "text") {
      content.push(paragraph(runs))
      continue
    }
    const item = { type: "listItem", content: [paragraph(runs)] }
    const last = content.at(-1)
    if (last?.type === names[kind]) last.content?.push(item)
    else content.push({ type: names[kind], content: [item] })
  }
  return { type: "doc", content }
}

const runOf = ({ text = "", marks = [] }: JSONContent): Run => {
  const mark = (type: string) => marks.find((each) => each.type === type)
  const url = mark("link")?.attrs?.href as string | undefined
  return { text, ...(mark("bold") && { bold: true }), ...(mark("italic") && { italic: true }), ...(url && { url }) }
}

/** A document of the writer as the text of a field. */
export function fromDocument({ content = [] }: JSONContent): string {
  const lines = content.flatMap((block): Line[] => {
    const kind = lists[block.type ?? ""]
    if (!kind) return [{ kind: "text", runs: (block.content ?? []).map(runOf) }]
    return (block.content ?? []).map((item) => ({ kind, runs: (item.content?.[0]?.content ?? []).map(runOf) }))
  })
  return writeProse(lines)
}

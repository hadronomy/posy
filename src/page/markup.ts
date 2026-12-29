import { isLink } from "./links"

/**
 * A long text is a string with a few signs of Markdown: `**bold**`, `*italic*`, `[text](address)`, and `- ` or `1. `
 * at the start of an item. Each line is a paragraph. A text that a person typed without a format is valid as it is.
 */
export interface Run {
  readonly text: string
  readonly bold?: boolean
  readonly italic?: boolean
  readonly url?: string
}
export type LineKind = "text" | "bullet" | "number"
export interface Line {
  readonly kind: LineKind
  readonly runs: ReadonlyArray<Run>
}

type Sign = "**" | "*"
type Piece = Run | { readonly sign: Sign; readonly opens: boolean; readonly closes: boolean }

const signs = /\\([\\*[\]().-])|\[((?:\\.|[^\\\]])+)\]\(([^()\s]+)\)|(\*+)/g

function piecesOf(source: string): ReadonlyArray<Piece> {
  const pieces: Piece[] = []
  let from = 0
  for (const match of source.matchAll(signs)) {
    if (match.index > from) pieces.push({ text: source.slice(from, match.index) })
    from = match.index + match[0].length
    const [all, escaped, label, url, stars] = match
    if (escaped) pieces.push({ text: escaped })
    else if (label && url && isLink(url)) pieces.push(...runsOf(label).map((run) => ({ ...run, url })))
    else if (stars && stars.length <= 3) {
      const opens = /\S/.test(source[from] ?? "")
      const closes = /\S/.test(source[match.index - 1] ?? "")
      if (stars.length > 1) pieces.push({ sign: "**", opens, closes })
      if (stars.length !== 2) pieces.push({ sign: "*", opens, closes })
    } else pieces.push({ text: all })
  }
  if (from < source.length) pieces.push({ text: source.slice(from) })
  return pieces
}

const sameFormat = (a: Run, b: Run) =>
  Boolean(a.bold) === Boolean(b.bold) && Boolean(a.italic) === Boolean(b.italic) && a.url === b.url

/** A sign without a partner is a character, so `5 * 3` stays as it is. */
function runsOf(source: string): ReadonlyArray<Run> {
  const pieces = piecesOf(source)
  const pairs = new Set<number>()
  const waiting = new Map<Sign, number>()
  pieces.forEach((piece, at) => {
    if (!("sign" in piece)) return
    const start = waiting.get(piece.sign)
    if (start !== undefined && piece.closes) {
      pairs.add(start).add(at)
      waiting.delete(piece.sign)
    } else if (start === undefined && piece.opens) waiting.set(piece.sign, at)
  })
  const on = { bold: false, italic: false }
  const runs: Run[] = []
  pieces.forEach((piece, at) => {
    if ("sign" in piece && pairs.has(at)) {
      const mark = piece.sign === "**" ? "bold" : "italic"
      on[mark] = !on[mark]
      return
    }
    const run: Run = "sign" in piece ? { text: piece.sign } : piece
    const next: Run = {
      text: run.text,
      ...((on.bold || run.bold) && { bold: true }),
      ...((on.italic || run.italic) && { italic: true }),
      ...(run.url && { url: run.url }),
    }
    const last = runs.at(-1)
    if (last && sameFormat(last, next)) runs[runs.length - 1] = { ...last, text: last.text + next.text }
    else runs.push(next)
  })
  return runs
}

export const readProse = (source: string): ReadonlyArray<Line> =>
  source.split("\n").map((line) => {
    const [start = "", number] = /^(?:- |(\d+)\. )/.exec(line) ?? []
    return {
      kind: !start ? "text" : number ? "number" : "bullet",
      runs: runsOf(line.slice(start.length)),
    }
  })

const escape = (text: string) => text.replaceAll(/[\\*[\]]/g, "\\$&")

/** A sign beside a space does not start or end a format, so the space between two formats keeps what they share. */
function tidy(runs: ReadonlyArray<Run>): ReadonlyArray<Run> {
  const parts = runs.flatMap((run) => (run.text.match(/\s+|\S+/g) ?? []).map((text) => ({ ...run, text })))
  const word = (from: number, step: number) => {
    let at = from
    while (parts[at] && !parts[at]?.text.trim()) at += step
    return parts[at]
  }
  return parts.map((part, at) => {
    if (part.text.trim()) return part
    const before = word(at, -1)
    const after = word(at, 1)
    return { ...part, bold: Boolean(before?.bold && after?.bold), italic: Boolean(before?.italic && after?.italic) }
  })
}

function writeRuns(runs: ReadonlyArray<Run>): string {
  const now = { bold: false, italic: false }
  const turn = (bold: boolean, italic: boolean) => {
    const made = (bold === now.bold ? "" : "**") + (italic === now.italic ? "" : "*")
    now.bold = bold
    now.italic = italic
    return made
  }
  const text = tidy(runs).map((run) => turn(Boolean(run.bold), Boolean(run.italic)) + escape(run.text))
  return text.join("") + turn(false, false)
}

/** The opposite of `readProse`. */
export function writeProse(lines: ReadonlyArray<Line>): string {
  let number = 0
  return lines
    .map(({ kind, runs }) => {
      number = kind === "number" ? number + 1 : 0
      const groups: Run[][] = []
      for (const run of runs) {
        const last = groups.at(-1)
        if (last && last[0]?.url === run.url) last.push(run)
        else groups.push([run])
      }
      const text = groups
        .map((group) => {
          const url = group[0]?.url
          if (!url) return writeRuns(group)
          return `[${writeRuns(group)}](${url.replaceAll("(", "%28").replaceAll(")", "%29")})`
        })
        .join("")
      if (kind === "bullet") return `- ${text}`
      if (kind === "number") return `${number}. ${text}`
      return text.replace(/^(-|\d+\.)(?= )/, (start) => `${start.slice(0, -1)}\\${start.at(-1)}`)
    })
    .join("\n")
}

/** The words without their format. */
export const plainOf = (source: string) =>
  readProse(source)
    .map(({ runs }) => runs.map((run) => run.text).join(""))
    .join("\n")

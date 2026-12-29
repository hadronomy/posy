import { readProse, type Line, type Run } from "./markup"
import { Text } from "./Text"

function Words({ run, bare }: { run: Run; bare: boolean }) {
  let words = <Text>{run.text}</Text>
  if (run.italic) words = <em>{words}</em>
  if (run.bold) words = <strong>{words}</strong>
  if (!run.url || bare) return words
  const web = run.url.startsWith("http")
  return (
    <a href={run.url} {...(web && { target: "_blank", rel: "noopener" })}>
      {words}
    </a>
  )
}

const inside = (line: Line, bare: boolean) => line.runs.map((run, at) => <Words key={at} run={run} bare={bare} />)

/** Neighbours of the same kind are one list. */
const groupsOf = (lines: ReadonlyArray<Line>) =>
  lines.reduce<Array<Line[]>>((groups, line) => {
    const last = groups.at(-1)
    if (last && line.kind !== "text" && last[0]?.kind === line.kind) last.push(line)
    else groups.push([line])
    return groups
  }, [])

/**
 * A long text with its format. A card is a link or a button, where neither a list nor another link is allowed,
 * so `bare` draws the same lines without them.
 */
export function Prose({ children, bare = false }: { children: string; bare?: boolean }) {
  return groupsOf(readProse(children)).map((group, at) => {
    const [{ kind } = { kind: "text" }] = group
    if (kind === "text" || bare)
      return group.map((line, index) => {
        const Tag = bare ? "span" : "p"
        const sign = kind === "number" ? `${index + 1}.` : kind === "bullet" ? "•" : undefined
        return (
          <Tag key={`${at}.${index}`} className={sign ? "line item" : "line"} data-sign={sign}>
            {line.runs.length ? inside(line, bare) : <br />}
          </Tag>
        )
      })
    const List = kind === "bullet" ? "ul" : "ol"
    return (
      <List key={at}>
        {group.map((line, index) => (
          <li key={index}>{inside(line, bare)}</li>
        ))}
      </List>
    )
  })
}

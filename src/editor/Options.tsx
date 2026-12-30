import type { CSSProperties } from "react"

export function Options<Value extends string>({
  label,
  value,
  options,
  set,
}: {
  label: string
  value: Value
  options: Readonly<Record<Value, string>>
  set: (value: Value) => void
}) {
  const entries = Object.entries(options) as Array<[Value, string]>
  const at = entries.findIndex(([id]) => id === value)
  return (
    <fieldset
      className="options"
      aria-label={label}
      style={{ "--at": Math.max(0, at), "--count": entries.length } as CSSProperties}
    >
      <span className="thumbOption" aria-hidden="true" />
      {entries.map(([id, name]) => (
        <button type="button" key={id} aria-pressed={id === value} onClick={() => set(id)}>
          {name}
        </button>
      ))}
    </fieldset>
  )
}

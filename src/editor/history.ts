import { useCallback, useReducer } from "react"

/** Changes of the same field in less than this time are one step, so an undo removes a word and not a letter. */
const pause = 700
const limit = 100

interface State<Value> {
  readonly past: ReadonlyArray<Value>
  readonly value: Value
  readonly future: ReadonlyArray<Value>
  readonly field: string | undefined
  readonly session: number | undefined
  readonly time: number
}
export type HistoryAction<Value> =
  | {
      readonly type: "change"
      readonly value: Value
      readonly field: string | undefined
      /** The changes of one visit to the writer are one step, because the writer has an undo of its own. */
      readonly session?: number | undefined
      readonly time: number
    }
  | { readonly type: "undo" | "redo" }
  | { readonly type: "reset"; readonly value: Value }

export const begin = <Value>(value: Value): State<Value> => ({
  past: [],
  value,
  future: [],
  field: undefined,
  session: undefined,
  time: 0,
})

export function step<Value>(state: State<Value>, action: HistoryAction<Value>): State<Value> {
  if (action.type === "reset") return begin(action.value)
  if (action.type === "change") {
    const { field, session } = action
    const near = session === undefined ? action.time - state.time < pause : true
    const joins = field !== undefined && field === state.field && session === state.session && near
    return {
      past: joins ? state.past : [...state.past, state.value].slice(-limit),
      value: action.value,
      future: [],
      field,
      session,
      time: action.time,
    }
  }
  const undo = action.type === "undo"
  const source = undo ? state.past : state.future
  const value = source.at(-1)
  if (value === undefined) return state
  const rest = source.slice(0, -1)
  const other = [...(undo ? state.future : state.past), state.value]
  return {
    past: undo ? rest : other,
    future: undo ? other : rest,
    value,
    field: undefined,
    session: undefined,
    time: 0,
  }
}

export function useHistory<Value>(initial: Value) {
  const [state, dispatch] = useReducer(step<Value>, initial, begin)
  return {
    value: state.value,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    change: useCallback(
      (value: Value, field?: string, session?: number) =>
        dispatch({ type: "change", value, field, session, time: performance.now() }),
      [],
    ),
    undo: useCallback(() => dispatch({ type: "undo" }), []),
    redo: useCallback(() => dispatch({ type: "redo" }), []),
    reset: useCallback((value: Value) => dispatch({ type: "reset", value }), []),
  }
}

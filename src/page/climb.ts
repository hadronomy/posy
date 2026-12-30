/** The window for a visitor, and the box of the page in the editor. */
export function scrollerOf(view: HTMLElement): Element {
  const stage = view.dataset.framed === undefined ? null : view.querySelector("#stage")
  return stage ?? document.documentElement
}

const swing = (at: number) => (at < 0.5 ? 4 * at ** 3 : 1 - (2 - 2 * at) ** 3 / 2)
const interruptions = ["wheel", "touchstart", "pointerdown", "keydown"] as const

/**
 * Scrolls to the top and calls `each` with the part of the way, from 0 to 1.
 * The first scroll, touch or key of the person stops it, and then the answer is `false`.
 */
export function climb(scroller: Element, each?: (way: number) => void): Promise<boolean> {
  const from = scroller.scrollTop
  const time = Math.min(1050, 650 + from * 0.2)
  const stop = new AbortController()
  for (const name of interruptions)
    window.addEventListener(name, () => stop.abort(), { signal: stop.signal, passive: true, capture: true })
  return new Promise((done) => {
    const start = performance.now()
    const step = (now: number) => {
      if (stop.signal.aborted) return done(false)
      const at = Math.min(1, Math.max(0, (now - start) / time))
      const way = swing(at)
      scroller.scrollTo({ top: from * (1 - way), behavior: "instant" })
      each?.(way)
      if (at < 1) return requestAnimationFrame(step)
      stop.abort()
      done(true)
    }
    requestAnimationFrame(step)
  })
}

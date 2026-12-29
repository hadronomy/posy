import { useEffect, type RefObject } from "react"

const films = new Map<string, Promise<Blob>>()
const load = (url: string) => {
  const film =
    films.get(url) ??
    fetch(url).then((answer) => (answer.ok ? answer.blob() : Promise.reject(new Error(`${url}: ${answer.status}`))))
  films.set(url, film)
  return film
}

/** Puts the film over the still picture for one turn. If the browser cannot show it, the picture stays. */
async function project(emoji: HTMLElement) {
  const { film, seconds } = emoji.dataset
  if (!film || emoji.dataset.playing !== undefined) return
  emoji.dataset.playing = ""
  const picture = new Image()
  picture.alt = ""
  try {
    // A film starts again only at a new address.
    picture.src = URL.createObjectURL(await load(film))
    await picture.decode()
    emoji.append(picture)
    emoji.classList.add("rolling")
    await new Promise((done) => setTimeout(done, Number(seconds) * 1000))
  } finally {
    emoji.classList.remove("rolling")
    picture.remove()
    URL.revokeObjectURL(picture.src)
    delete emoji.dataset.playing
  }
}

/** The longest movement in `motion.css`. */
const longest = 1500
const still = "(prefers-reduced-motion: reduce)"

function play(host: HTMLElement) {
  if (matchMedia(still).matches) return
  for (const emoji of [host, ...host.querySelectorAll<HTMLElement>("[data-film]")])
    project(emoji).catch(() => films.delete(emoji.dataset.film ?? ""))
  if (host.dataset.play !== undefined) return
  host.dataset.play = ""
  setTimeout(() => delete host.dataset.play, longest)
}

const hostOf = (target: EventTarget | null) =>
  target instanceof Element ? (target.closest<HTMLElement>("a, button") ?? target.closest<HTMLElement>(".emoji")) : null

/** Moves the icons and the emoji: one time when they appear, and again under a pointer or with the focus. */
export function useMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const view = root.current
    if (!view) return
    const stop = new AbortController()
    const enter = (event: PointerEvent) => {
      const host = hostOf(event.target)
      const inside = event.relatedTarget instanceof Node && host?.contains(event.relatedTarget)
      if (host && !inside && event.pointerType === "mouse") play(host)
    }
    const press = (event: PointerEvent) => {
      const host = hostOf(event.target)
      if (host && event.pointerType !== "mouse") play(host)
    }
    const focus = (event: FocusEvent) => {
      const host = hostOf(event.target)
      if (host?.matches(":focus-visible")) play(host)
    }
    view.addEventListener("pointerover", enter, stop)
    view.addEventListener("pointerdown", press, stop)
    view.addEventListener("focusin", focus, stop)

    const appear = new IntersectionObserver(
      (entries) =>
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, index) => {
            appear.unobserve(target)
            setTimeout(() => play(target as HTMLElement), 400 + index * 110)
          }),
      { threshold: 1 },
    )
    const observed = new WeakSet<Element>()
    const watch = () => {
      for (const part of view.querySelectorAll(".emoji, .mini, .place")) {
        if (observed.has(part)) continue
        observed.add(part)
        appear.observe(part)
      }
    }
    watch()
    // The editor and the popups add parts later.
    const added = new MutationObserver(watch)
    added.observe(view, { childList: true, subtree: true })
    return () => {
      stop.abort()
      appear.disconnect()
      added.disconnect()
    }
  }, [root])
}

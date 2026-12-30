import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react"

import { climb, scrollerOf } from "./climb"
import { letters } from "./graphemes"
import { imageSources } from "./images"
import { Icon, Sign } from "./marks"
import type { Page, Picture } from "./schema"
import type { TemplateId } from "./templates"
import { Text } from "./Text"
import type { Words } from "./words"

const still = "(prefers-reduced-motion: reduce)"
const between = (from: number, to: number, way: number) => from + (to - from) * way

const frames: Partial<Record<TemplateId, string>> = {
  sky: "20 20 62 60",
  garden: "18 18 64 64",
  inks: "22 22 56 56",
  market: "20 18 62 66",
}

/** The object of a template. A bill has a ticket, and its words are on it. */
export function Figure({ template, children }: { template: TemplateId; children?: ReactNode }) {
  return (
    <span className="figure">
      <span className="wake">
        {template === "bill" && <span className="ticket">{children ?? <Icon name="up" />}</span>}
        {template === "index" && (
          <svg viewBox="0 0 34 68" aria-hidden="true">
            {[1, 17, 33, 49].map((y) => (
              <path
                key={y}
                d={`M${y === 1 ? 0 : 6} ${y}h${y === 1 ? 34 : 22}`}
                stroke="currentColor"
                strokeWidth="1.5"
              />
            ))}
            <rect className="car" x="11" y="56" width="12" height="12" />
          </svg>
        )}
        {frames[template] && (
          <svg viewBox={frames[template]} aria-hidden="true">
            <Sign template={template} />
          </svg>
        )}
      </span>
    </span>
  )
}

export function Face({ picture, style }: { picture: Picture; style: CSSProperties }) {
  return (
    <span className={`face ${picture.mode}`}>
      {picture.image && <img alt="" draggable={false} style={style} {...imageSources(picture.image, "160px")} />}
    </span>
  )
}

/**
 * Puts a copy of an element over the page, at the same place. The element itself stays there without its paint.
 * With `part`, only that part of the element leaves, and the rest stays on the page.
 */
function lift(element: HTMLElement, view: HTMLElement, part?: string) {
  const paint = (of: HTMLElement) => (part && of.querySelector<HTMLElement>(part)) || of
  const box = element.getBoundingClientRect()
  const copy = element.cloneNode(true) as HTMLElement
  copy.classList.add("flight")
  copy.setAttribute("aria-hidden", "true")
  Object.assign(copy.style, {
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    fontSize: getComputedStyle(element).fontSize,
  })
  const flying = paint(copy)
  copy.style.visibility = "hidden"
  flying.style.visibility = "visible"
  view.append(copy)
  const left = paint(element)
  left.style.visibility = "hidden"
  return {
    box,
    copy,
    flying,
    land: async (whole: boolean) => {
      if (!whole) await copy.animate({ opacity: 0 }, { duration: 140, fill: "forwards" }).finished
      copy.remove()
      left.style.visibility = ""
    },
  }
}

/** Each object leaves in its own way. `out` is the distance to the edge above. */
const flights: Readonly<Record<TemplateId, (out: number) => Keyframe[]>> = {
  sky: (out) => [
    { transform: "translate(-12px, 9px) rotate(9deg)", offset: 0.24, easing: "cubic-bezier(.5,0,.9,.6)" },
    { transform: `translate(34px, ${out * -0.4}px) rotate(-14deg)`, offset: 0.62, easing: "linear" },
    { transform: `translate(120px, ${-out}px) rotate(-30deg) scale(.8)` },
  ],
  garden: (out) => [
    { transform: "scale(.84) rotate(-24deg)", offset: 0.24, easing: "cubic-bezier(.5,0,.8,.5)" },
    { transform: `translate(-44px, ${-out}px) rotate(330deg)` },
  ],
  inks: (out) => [
    { transform: "translateY(7px)", offset: 0.22, easing: "cubic-bezier(.5,0,.8,.5)" },
    { transform: `translateY(${-out}px) rotate(45deg)` },
  ],
  market: (out) => [
    { transform: "translateY(6px) scale(1.14, .82)", offset: 0.22, easing: "cubic-bezier(.3,0,.8,.6)" },
    { transform: `translateY(${out * -0.5}px) scale(.93, 1.09) rotate(-16deg)`, offset: 0.6, easing: "linear" },
    { transform: `translateY(${-out}px) rotate(-48deg)` },
  ],
  index: (out) => [
    { transform: "translateY(3px) scaleY(.8)", offset: 0.2, easing: "cubic-bezier(.6,0,.8,.4)" },
    { transform: `translateY(${-out}px) scaleY(1.9)` },
  ],
  bill: (out) => [
    { transform: "translateY(5px) rotate(-5deg)", offset: 0.26, easing: "cubic-bezier(.5,0,.8,.5)" },
    { transform: `translateY(${-out}px) rotate(-17deg)` },
  ],
}

async function throwObject(link: HTMLElement, view: HTMLElement, template: TemplateId) {
  const figure = link.querySelector<HTMLElement>(".figure")
  if (!figure) return climb(scrollerOf(view))
  // The sun leaves its line, and the car leaves its floors.
  const { box, flying, land } = lift(figure, view, { inks: "svg", index: ".car" }[template as string])
  const unit = template === "index" ? 34 / box.width : 1
  flying.animate([{ transform: "none", easing: "ease-out" }, ...flights[template]((box.bottom + 40) * unit)], {
    duration: 680,
    fill: "forwards",
  })
  await new Promise((done) => setTimeout(done, 130))
  const whole = await climb(scrollerOf(view))
  await land(whole)
  return whole
}

async function sendPortrait(link: HTMLElement, view: HTMLElement) {
  const face = link.querySelector<HTMLElement>(".face")
  const home = view.querySelector<HTMLElement>("header :is(.crop, .avatar)")
  const scroller = scrollerOf(view)
  if (!face || !home) return climb(scroller)
  const { box, copy, land } = lift(face, view)
  const goal = home.getBoundingClientRect()
  const top = goal.top + scroller.scrollTop
  // The copy has its last size from the start, because a picture gets blurred when it grows.
  copy.style.width = `${home.offsetWidth}px`
  copy.style.borderRadius = getComputedStyle(home).borderRadius
  home.style.visibility = "hidden"
  const move = (way: number) => {
    const arc = Math.sin(way * Math.PI)
    const x = between(0, goal.left - box.left, way) + arc * 24
    const y = between(0, top - box.top, way)
    const size = between(box.width / goal.width, 1, way)
    copy.style.transform = `translate(${x}px, ${y}px) scale(${size}) rotate(${arc * -7}deg)`
  }
  move(0)
  const whole = await climb(scroller, move)
  home.style.visibility = ""
  await land(whole)
  if (whole) home.animate({ scale: [1, 1.045, 1] }, { duration: 300, easing: "ease-out" })
  return whole
}

async function sendName(link: HTMLElement, view: HTMLElement) {
  const name = link.querySelector<HTMLElement>(".closing")
  const title = view.querySelector<HTMLElement>("header h1")
  const scroller = scrollerOf(view)
  if (!name || !title) return climb(scroller)
  const { box, copy, land } = lift(name, view)
  const range = document.createRange()
  range.selectNodeContents(title)
  const goal = range.getBoundingClientRect()
  const top = goal.top + scroller.scrollTop
  // A title of two lines can be larger than the name, and the name in one line must stay on the screen.
  const size = Math.min(1, parseFloat(getComputedStyle(title).fontSize) / parseFloat(getComputedStyle(name).fontSize))
  const centered = getComputedStyle(title).textAlign === "center"
  const x = goal.left - box.left + (centered ? (goal.width - box.width * size) / 2 : 0)
  title.style.opacity = "0"
  const move = (way: number) => {
    copy.style.transform = `translate(${x * way}px, ${(top - box.top) * way}px) scale(${between(1, size, way)})`
    // The title can break its lines at another place, so the two change over in the last points of the way.
    const over = Math.max(0, (way - 0.985) / 0.015)
    copy.style.opacity = String(1 - over)
    title.style.opacity = String(over)
  }
  move(0)
  const whole = await climb(scroller, move)
  title.style.opacity = ""
  await land(whole)
  return whole
}

const width = (line: ReadonlyArray<string>) => letters(line.join(" ")).length
const longest = (lines: string[][]) => Math.max(...lines.map(width))

/** Divides a long name in lines of a similar length, so that it stays large. */
export function linesOf(name: string): string[] {
  const words = name.trim().split(/\s+/)
  const count = Math.min(3, words.length, Math.ceil(width(words) / 14))
  const divide = (rest: string[], lines: number): string[][] => {
    if (lines === 1) return [rest]
    const options = Array.from({ length: rest.length - lines + 1 }, (_, at) => [
      rest.slice(0, at + 1),
      ...divide(rest.slice(at + 1), lines - 1),
    ])
    return options.reduce((best, option) => (longest(option) < longest(best) ? option : best))
  }
  return divide(words, count).map((line) => line.join(" "))
}

/** The name as wide as the page. Its size comes from its width in `em`, and that changes only with the letters. */
function Closing({ name }: { name: string }) {
  const element = useRef<HTMLSpanElement>(null)
  const lines = linesOf(name)
  useLayoutEffect(() => {
    const measure = () => {
      const text = element.current
      if (text) text.style.setProperty("--wide", String(text.offsetWidth / parseFloat(getComputedStyle(text).fontSize)))
    }
    measure()
    // The letters of the template come later, and they have another width.
    void document.fonts.ready.then(measure)
  }, [])
  return (
    <span
      className="closing"
      ref={element}
      // A guess for the time before the program runs.
      style={{ "--wide": Math.max(...lines.map((line) => letters(line).length)) * 0.6 } as CSSProperties}
    >
      {lines.map((line) => (
        <span key={line}>
          <Text>{line}</Text>
        </span>
      ))}
    </span>
  )
}

/** A button that comes when the person goes back up, and shows how far the top is. */
export function Near({ word }: { word: Words }) {
  const button = useRef<HTMLButtonElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const root = button.current?.closest<HTMLElement>("#view")
    if (!root) return
    const scroller = scrollerOf(root)
    const source = scroller === document.documentElement ? window : scroller
    const end = root.querySelector(".ending")
    let last = scroller.scrollTop
    const look = () => {
      const { scrollTop: top, scrollHeight, clientHeight } = scroller
      ring.current?.style.setProperty("stroke-dashoffset", String(1 - top / Math.max(1, scrollHeight - clientHeight)))
      const moved = top - last
      // A finger is never quiet, so a small movement decides nothing.
      if (Math.abs(moved) < 10) return
      last = top
      // At the end of the page, the link there does the same.
      const ended = end && end.getBoundingClientRect().top < innerHeight - 40
      setOn(moved < 0 && !ended && top > clientHeight * 0.6)
    }
    look()
    source.addEventListener("scroll", look, { passive: true })
    return () => source.removeEventListener("scroll", look)
  }, [])
  return (
    <button
      type="button"
      ref={button}
      className="near"
      data-on={on || undefined}
      aria-label={word.top}
      onClick={(event) => {
        const root = event.currentTarget.closest<HTMLElement>("#view")
        if (!root) return
        const scroller = scrollerOf(root)
        if (matchMedia(still).matches) scroller.scrollTo({ top: 0, behavior: "instant" })
        else void climb(scroller)
      }}
    >
      <svg viewBox="0 0 52 52" className="ring" aria-hidden="true">
        <circle cx="26" cy="26" r="24.5" pathLength="1" ref={ring} />
      </svg>
      <Icon name="up" />
    </button>
  )
}

/** The choice of the person. Without a picture there is no portrait to send home, so the object takes its place. */
export const endingOf = ({ ending, picture }: Page) => (ending === "portrait" && !picture.image ? undefined : ending)

/** The end of the page, and the way back to its top. */
export function Ending({ page, word, frame }: { page: Page; word: Words; frame: CSSProperties }) {
  const busy = useRef(false)
  const kind = endingOf(page)
  const label = (
    <span className="label">
      {word.top}
      <Icon name="up" />
    </span>
  )
  const go = async (event: MouseEvent<HTMLAnchorElement>) => {
    const link = event.currentTarget
    const view = link.closest<HTMLElement>("#view")
    // The link itself goes to the top, also without this program and for a person who asks for less motion.
    if (!view || event.metaKey || event.ctrlKey || event.shiftKey || matchMedia(still).matches) return
    event.preventDefault()
    if (busy.current) return
    busy.current = true
    try {
      const whole = await (kind === "portrait"
        ? sendPortrait(link, view)
        : kind === "name"
          ? sendName(link, view)
          : kind === "near"
            ? climb(scrollerOf(view))
            : throwObject(link, view, page.template))
      // The next Tab starts at the top, as after a real link.
      if (whole) view.querySelector<HTMLElement>("#top")?.focus({ preventScroll: true })
    } finally {
      busy.current = false
    }
  }
  return (
    <footer data-part="design">
      <a className="ending" data-kind={kind ?? "object"} href="#top" onClick={(event) => void go(event)}>
        {kind === "portrait" && <Face picture={page.picture} style={frame} />}
        {!kind && <Figure template={page.template}>{page.template === "bill" && label}</Figure>}
        {(kind || page.template !== "bill") && label}
        {kind === "name" && <Closing key={`${page.template} ${page.name}`} name={page.name} />}
      </a>
    </footer>
  )
}

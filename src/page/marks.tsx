import {
  ArrowDown02Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowUp02Icon,
  ArrowUpRight01Icon,
  Call02Icon,
  Cancel01Icon,
  Location01Icon,
  Mail01Icon,
  SearchAddIcon,
} from "@hugeicons/core-free-icons"

import type { Network } from "./schema"
import type { TemplateId } from "./templates"

import { Glyph, type IconShapes } from "./Glyph"
import { networkPaths } from "./network-paths"

/** Two arcs beside the receiver, which show only while it rings. */
const waves: IconShapes = [
  ["path", { d: "M14.5 6.2a4.4 4.4 0 0 1 3.3 3.3", key: "near" }],
  ["path", { d: "M15.2 2.6a8 8 0 0 1 6.2 6.2", key: "far" }],
]
/** The clock of Hugeicons, with a path for each hand. */
const clock: IconShapes = [
  ["circle", { cx: 12, cy: 12, r: 10, key: "face" }],
  ["path", { d: "M12 12V8", key: "minutes" }],
  ["path", { d: "m12 12 2 2", key: "hours" }],
]
/** `motion.css` moves the paths by their order. */
const icons = {
  out: ArrowUpRight01Icon,
  right: ArrowRight02Icon,
  up: ArrowUp02Icon,
  down: ArrowDown02Icon,
  email: Mail01Icon,
  place: Location01Icon,
  phone: [...Call02Icon, ...waves],
  zoom: SearchAddIcon,
  time: clock,
  back: ArrowLeft02Icon,
  previous: ArrowLeft01Icon,
  next: ArrowRight01Icon,
  close: Cancel01Icon,
} satisfies Record<string, IconShapes>

export function Icon({ name }: { name: keyof typeof icons }) {
  return <Glyph icon={icons[name]} className={`icon icon-${name}${name === "out" || name === "right" ? " arr" : ""}`} />
}

export function NetworkIcon({ network }: { network: Network }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d={networkPaths[network]} />
    </svg>
  )
}

export function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 3.8v16.4L20 12z" />
    </svg>
  )
}

const florets = (count: number, d: string) =>
  Array.from({ length: count }, (_, index) => (
    <path key={index} transform={`rotate(${(360 * index) / count} 50 50)`} d={d} fill="currentColor" />
  ))

/** The small sign of a template: a flower, a sun, a cherry or a paper bird. */
export function Sign({ template }: { template: TemplateId }) {
  if (template === "market")
    return (
      <path
        fill="currentColor"
        d="M48 33C31 33 23 48 25 61c4 19 40 22 48-1 6-16-9-29-21-26 6-8 12-9 22-9-10-6-21-3-26 8Z"
      />
    )
  if (template === "garden")
    return (
      <>
        {florets(12, "M50 46Q40 30 49 26Q57 24 50 46")}
        <circle cx="50" cy="50" r="5" fill="currentColor" />
      </>
    )
  if (template === "inks")
    return (
      <>
        {florets(24, "M48.8 35 50 23 51.2 35Z")}
        <circle cx="50" cy="50" r="12" fill="currentColor" />
      </>
    )
  return (
    <>
      <path d="M25 47 76 27 57 73 47 55 38 66 40 52Z" fill="currentColor" />
      <path d="m40 52 28-19-21 22" fill="var(--paper)" />
    </>
  )
}

export function Seal({ text, email, template }: { text: string; email: string; template: TemplateId }) {
  const ring = `${text.toUpperCase()}   ✴   `
  return (
    <a className="seal" href={`mailto:${email}`} aria-label={text}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <path id="ring" d="M50 50m-35 0a35 35 0 1 1 70 0a35 35 0 1 1-70 0" />
        </defs>
        <g className="spin">
          <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <text>
            <textPath href="#ring" textLength="213" lengthAdjust="spacingAndGlyphs">
              {ring + ring}
            </textPath>
          </text>
        </g>
        <Sign template={template} />
      </svg>
    </a>
  )
}

/** The mark of Pocket ID, from its repository. */
export function PocketIdMark() {
  return (
    <svg viewBox="-346.211 -706.48 712.96 712.96" aria-hidden="true">
      <path
        fill="currentColor"
        d="M-250.368,-706.48C-166.912,-706.48 -83.456,-706.48 0,-706.48C149.377,-706.48 270.906,-584.953 270.906,-435.576C270.906,-376.876 252.438,-321.028 217.506,-274.062C183.258,-228.019 136.385,-194.563 81.955,-177.305C76.939,-175.715 71.924,-174.124 66.908,-172.534C54.955,-231.481 43.003,-290.429 31.05,-349.376C34.355,-350.974 37.661,-352.571 40.966,-354.169C73.345,-369.822 94.269,-403.156 94.269,-439.094C94.269,-491.073 51.982,-533.36 0,-533.36C-51.978,-533.36 -94.267,-491.073 -94.267,-439.094C-94.267,-403.156 -73.344,-369.822 -40.963,-354.169C-37.718,-352.6 -34.473,-351.032 -31.228,-349.463C-50.48,-230.815 -69.733,-112.167 -88.985,6.48C-142.779,6.48 -196.574,6.48 -250.368,6.48Z"
      />
    </svg>
  )
}

"use client"

import { Slider } from "@base-ui/react/slider"
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"

import { imageSources } from "@/page/images"
import { framing } from "@/page/PageView"
import type { Page, Picture } from "@/page/schema"

import { ImageField } from "./ImageField"
import { Options } from "./Options"

const longest = 3
const percent = (value: number) => Math.min(100, Math.max(0, value))
const zoomed = (value: number) => Math.min(longest, Math.max(1, value))
const arrows: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [1, 0],
  ArrowRight: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
}

/** The place of the picture after a movement. Without spare picture on that side, there is nothing to move. */
const place = (at: number, moved: number, spare: number) => (spare > 0.5 ? percent(at - (moved * 100) / spare) : at)

interface Grip {
  readonly left: number
  readonly top: number
  /** The distance between two fingers, or 1 for one finger. */
  readonly spread: number
}
type Fingers = Map<number, { readonly x: number; readonly y: number }>

function gripOf(fingers: Fingers): Grip | null {
  const [a, b = a] = fingers.values()
  if (!a || !b) return null
  return { left: (a.x + b.x) / 2, top: (a.y + b.y) / 2, spread: Math.hypot(a.x - b.x, a.y - b.y) || 1 }
}

/** The frame of the picture. One finger moves it, and two fingers change its size. */
function Frame({ picture, change }: { picture: Picture; change: (patch: Partial<Picture>) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const fingers = useRef<Fingers>(new Map())
  const from = useRef<{ grip: Grip; picture: Picture } | null>(null)
  const [held, setHeld] = useState(false)

  // The start changes with each finger, so the picture never jumps when the second one comes or goes.
  const hold = () => {
    const grip = gripOf(fingers.current)
    from.current = grip && { grip, picture }
    setHeld(Boolean(grip))
  }
  const drag = (event: PointerEvent) => {
    if (!fingers.current.has(event.pointerId)) return
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const start = from.current
    const grip = gripOf(fingers.current)
    const image = box.current?.querySelector("img")
    if (!start || !grip || !image || !box.current) return
    const { clientWidth: width, clientHeight: height } = box.current
    const zoom = zoomed((start.picture.zoom * grip.spread) / start.grip.spread)
    const scale = zoom * Math.max(width / image.naturalWidth, height / image.naturalHeight)
    change({
      zoom,
      x: place(start.picture.x, grip.left - start.grip.left, image.naturalWidth * scale - width),
      y: place(start.picture.y, grip.top - start.grip.top, image.naturalHeight * scale - height),
    })
  }
  const release = (event: PointerEvent) => {
    if (fingers.current.delete(event.pointerId)) hold()
  }
  const press = (event: KeyboardEvent) => {
    const direction = arrows[event.key]
    if (!direction) return
    event.preventDefault()
    const distance = event.shiftKey ? 10 : 2
    change({ x: percent(picture.x + distance * direction[0]), y: percent(picture.y + distance * direction[1]) })
  }

  // A browser sends two fingers on a trackpad as a wheel with Control. React listens too late to stop its own zoom.
  const spread = useEffectEvent((event: WheelEvent) => {
    if (!event.ctrlKey) return
    event.preventDefault()
    change({ zoom: zoomed(picture.zoom * Math.exp(-event.deltaY / 100)) })
  })
  useEffect(() => {
    const element = box.current
    const listen = (event: WheelEvent) => spread(event)
    element?.addEventListener("wheel", listen, { passive: false })
    return () => element?.removeEventListener("wheel", listen)
  }, [])

  return (
    <div
      ref={box}
      className={`crop samplePic ${picture.mode}`}
      data-held={held || undefined}
      data-base-ui-swipe-ignore=""
      aria-label="Encuadre de la foto"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- no HTML element moves in two directions
      role="slider"
      tabIndex={0}
      aria-valuetext={`${Math.round(picture.x)} % horizontal, ${Math.round(picture.y)} % vertical`}
      aria-valuenow={Math.round(picture.y)}
      onPointerDown={(event) => {
        if (event.button !== 0 || fingers.current.size === 2) return
        event.currentTarget.setPointerCapture(event.pointerId)
        fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
        hold()
      }}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={release}
      onDoubleClick={() => change({ zoom: picture.zoom > 1 ? 1 : 2 })}
      onKeyDown={press}
    >
      <img
        alt=""
        draggable={false}
        style={framing(picture)}
        {...(picture.image && imageSources(picture.image, "360px"))}
      />
    </div>
  )
}

/** The profile picture: its kind, its frame and its zoom. */
export function PictureEditor({ page, set }: { page: Page; set: (picture: Picture, field?: string) => void }) {
  const { picture } = page
  const change = (patch: Partial<Picture>, field?: string) => set({ ...picture, ...patch }, field)
  const modes = { photo: "Foto", logo: "Logo", ...(page.template === "sky" && { stamp: "Sello" }) }
  return (
    <div className="photoSettings">
      <ImageField
        label="Imagen"
        value={picture.image}
        set={(image) => change({ image, zoom: 1, x: 50, y: 50 })}
        clear={() => {
          const { image: _, ...rest } = picture
          set(rest)
        }}
      />
      {picture.image && (
        <Options
          label="Tipo de imagen"
          value={picture.mode}
          options={modes as Record<Picture["mode"], string>}
          set={(mode) => change({ mode })}
        />
      )}
      {picture.image && picture.mode === "logo" && (
        <div className="crop samplePic logo">
          <img alt="" draggable={false} {...imageSources(picture.image, "360px")} />
        </div>
      )}
      {picture.image && picture.mode !== "logo" && (
        <>
          <Frame picture={picture} change={(patch) => change(patch, "frame")} />
          <Slider.Root
            className="zoomLine"
            min={1}
            max={longest}
            step={0.01}
            value={picture.zoom}
            onValueChange={(zoom) => change({ zoom }, "frame")}
          >
            <Slider.Label>Zoom</Slider.Label>
            <Slider.Control className="zoomControl" data-base-ui-swipe-ignore="">
              <Slider.Track className="zoomTrack">
                <Slider.Indicator className="zoomFill" />
                <Slider.Thumb className="zoomThumb" />
              </Slider.Track>
            </Slider.Control>
            <output>{Math.round(picture.zoom * 100)} %</output>
          </Slider.Root>
          <p className="subtle">Arrastra la foto para encuadrarla. Con dos dedos cambias su tamaño.</p>
        </>
      )}
    </div>
  )
}

"use client"

import { Dialog } from "@base-ui/react/dialog"
import {
  Camera01Icon,
  Cancel01Icon,
  Delete02Icon,
  ImageAdd02Icon,
  Loading03Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { useId, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type PointerEvent } from "react"

import { artworkIds, artworks } from "@/page/art"
import { Glyph } from "@/page/Glyph"
import { imageSources, imageUrl } from "@/page/images"
import { framing } from "@/page/PageView"
import type { ImageRef, Page, Picture } from "@/page/schema"

export function Tool({ label, children, ...rest }: { label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className="tool" aria-label={label} title={label} {...rest}>
      {children}
    </button>
  )
}

export function Field({
  label,
  value,
  set,
  kind = "text",
  hint,
  problem,
  ...rest
}: {
  label: string
  value: string
  set: (value: string) => void
  kind?: "text" | "long" | "url" | "email"
  hint?: string | undefined
  problem?: string | undefined
  name?: string
  placeholder?: string | undefined
  maxLength?: number
}) {
  const note = useId()
  const shared = {
    ...rest,
    value,
    "aria-invalid": Boolean(problem),
    "aria-describedby": hint || problem ? note : undefined,
  }
  return (
    <label className="field">
      {label}
      {kind === "long" ? (
        <textarea rows={3} {...shared} onChange={(event) => set(event.target.value)} />
      ) : (
        <input
          type={kind === "email" ? "email" : "text"}
          {...(kind === "url" && { inputMode: "url", autoCapitalize: "none", spellCheck: false })}
          autoComplete="off"
          {...shared}
          onChange={(event) => set(event.target.value)}
        />
      )}
      {problem ? (
        <span id={note} role="alert">
          {problem}
        </span>
      ) : (
        hint && (
          <span id={note} className="hintLine">
            {hint}
          </span>
        )
      )}
    </label>
  )
}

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
  return (
    <fieldset className="options" aria-label={label}>
      {(Object.entries(options) as Array<[Value, string]>).map(([id, name]) => (
        <button type="button" key={id} aria-pressed={id === value} onClick={() => set(id)}>
          {name}
        </button>
      ))}
    </fieldset>
  )
}

async function send(file: File): Promise<ImageRef> {
  const response = await fetch("/api/media", { method: "POST", body: file })
  const answer = (await response.json().catch(() => ({}))) as { image?: ImageRef; message?: string }
  if (!answer.image) throw new Error(answer.message ?? "No pudimos subir la imagen. Inténtalo de nuevo.")
  return answer.image
}

/** Opens the file dialog, sends the picture and gives its name back. */
export function useUpload(done: (image: ImageRef) => void) {
  const [state, setState] = useState<{ busy: boolean; problem?: string }>({ busy: false })
  const input = useRef<HTMLInputElement>(null)
  return {
    ...state,
    choose: () => input.current?.click(),
    input: (
      <input
        type="file"
        hidden
        ref={input}
        accept="image/jpeg,image/png,image/webp"
        onChange={async (event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (!file) return
          setState({ busy: true })
          try {
            done(await send(file))
            setState({ busy: false })
          } catch (cause) {
            const offline = cause instanceof TypeError
            setState({
              busy: false,
              problem: offline ? "No hay conexión. Inténtalo de nuevo." : (cause as Error).message,
            })
          }
        }}
      />
    ),
  }
}

/** Own pictures first, and the artwork of the templates below. */
export function ImageField({
  label,
  value,
  set,
  clear,
}: {
  label: string
  value: ImageRef | undefined
  set: (value: ImageRef) => void
  clear?: () => void
}) {
  const [open, setOpen] = useState(false)
  const pick = (image: ImageRef) => {
    set(image)
    setOpen(false)
  }
  const upload = useUpload(pick)
  return (
    <div className="field">
      {label}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <div className="imageField">
          <Dialog.Trigger className="imageButton">
            {value ? <img src={imageUrl(value, 640)} alt="" /> : <Glyph icon={ImageAdd02Icon} />}
            <span>{value ? "Cambiar imagen" : "Elegir imagen"}</span>
          </Dialog.Trigger>
          {clear && value && (
            <Tool label="Quitar imagen" onClick={clear}>
              <Glyph icon={Delete02Icon} />
            </Tool>
          )}
        </div>
        <Dialog.Portal>
          <Dialog.Backdrop className="editorVeil" />
          <Dialog.Viewport className="editorPlacement">
            <Dialog.Popup className="library">
              <div className="libraryHead">
                <Dialog.Title>Elige una imagen</Dialog.Title>
                <Dialog.Close className="tool" aria-label="Cerrar">
                  <Glyph icon={Cancel01Icon} />
                </Dialog.Close>
              </div>
              <div className="libraryBody">
                {upload.input}
                <button type="button" className="uploadTile" onClick={upload.choose} disabled={upload.busy}>
                  {upload.busy ? <Glyph icon={Loading03Icon} className="turning" /> : <Glyph icon={Camera01Icon} />}
                  <span>
                    {upload.busy ? "Subiendo…" : "Subir una imagen"}
                    <small>JPG, PNG o WebP, hasta 25 MB</small>
                  </span>
                </button>
                {upload.problem && <p role="alert">{upload.problem}</p>}
                <h3>Obras de dominio público</h3>
                <div className="artGrid">
                  {artworkIds.map((id) => (
                    <button
                      type="button"
                      key={id}
                      aria-pressed={value === `art/${id}`}
                      onClick={() => pick(`art/${id}`)}
                    >
                      <img src={imageUrl(`art/${id}`, 640)} alt="" loading="lazy" />
                      <span>
                        {artworks[id].title}
                        <small>{artworks[id].artist}</small>
                      </span>
                      {value === `art/${id}` && <Glyph icon={Tick02Icon} />}
                    </button>
                  ))}
                </div>
                <p className="subtle">National Gallery of Art, Washington. Acceso abierto.</p>
              </div>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}

const percent = (value: number) => Math.min(100, Math.max(0, value))
const arrows: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [1, 0],
  ArrowRight: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
}

/** The profile picture: its kind, its frame and its zoom. */
export function PictureEditor({ page, set }: { page: Page; set: (picture: Picture, field?: string) => void }) {
  const { picture } = page
  const drag = useRef<{ x: number; y: number; left: number; top: number; spareX: number; spareY: number } | null>(null)
  const free = picture.mode !== "logo"
  const change = (patch: Partial<Picture>, field?: string) => set({ ...picture, ...patch }, field)
  const modes = { photo: "Foto", logo: "Logo", ...(page.template === "sky" && { stamp: "Sello" }) }

  const start = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget
    const image = box.querySelector("img")
    if (!free || !image || event.button !== 0 || !event.isPrimary) return
    box.setPointerCapture(event.pointerId)
    const scale = picture.zoom * Math.max(box.clientWidth / image.naturalWidth, box.clientHeight / image.naturalHeight)
    drag.current = {
      x: picture.x,
      y: picture.y,
      left: event.clientX,
      top: event.clientY,
      spareX: image.naturalWidth * scale - box.clientWidth,
      spareY: image.naturalHeight * scale - box.clientHeight,
    }
  }
  const move = (event: PointerEvent) => {
    const from = drag.current
    if (!from) return
    change(
      {
        x: from.spareX > 0.5 ? percent(from.x - ((event.clientX - from.left) * 100) / from.spareX) : from.x,
        y: from.spareY > 0.5 ? percent(from.y - ((event.clientY - from.top) * 100) / from.spareY) : from.y,
      },
      "frame",
    )
  }
  const press = (event: KeyboardEvent) => {
    const direction = arrows[event.key]
    if (!direction || !free) return
    event.preventDefault()
    const distance = event.shiftKey ? 10 : 2
    change(
      { x: percent(picture.x + distance * direction[0]), y: percent(picture.y + distance * direction[1]) },
      "frame",
    )
  }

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
        <>
          <Options
            label="Tipo de imagen"
            value={picture.mode}
            options={modes as Record<Picture["mode"], string>}
            set={(mode) => change({ mode })}
          />
          <div
            className={`crop samplePic ${picture.mode}`}
            aria-label="Encuadre de la foto"
            {...(free && {
              role: "slider",
              tabIndex: 0,
              "aria-valuetext": `${Math.round(picture.x)} % horizontal, ${Math.round(picture.y)} % vertical`,
              "aria-valuenow": Math.round(picture.y),
              onPointerDown: start,
              onPointerMove: move,
              onLostPointerCapture: () => (drag.current = null),
              onKeyDown: press,
            })}
          >
            <img alt="" draggable={false} style={framing(picture)} {...imageSources(picture.image, "360px")} />
          </div>
        </>
      )}
      {picture.image && free && (
        <>
          <label className="zoomLine">
            Zoom
            <input
              type="range"
              min="1"
              max="3"
              step=".01"
              value={picture.zoom}
              onChange={(event) => change({ zoom: Number(event.target.value) }, "zoom")}
            />
            <output>{Math.round(picture.zoom * 100)} %</output>
          </label>
          <p className="subtle">Arrastra la foto o usa las flechas para encuadrarla.</p>
        </>
      )}
    </div>
  )
}

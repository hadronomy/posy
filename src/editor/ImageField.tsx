"use client"

import {
  Camera01Icon,
  Cancel01Icon,
  Delete02Icon,
  ImageAdd02Icon,
  Loading03Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"
import { useRef, useState } from "react"

import { artworkIds, artworks } from "@/page/art"
import { Glyph } from "@/page/Glyph"
import { imageUrl } from "@/page/images"
import type { ImageRef } from "@/page/schema"

import { Tool } from "./Tool"
import { Tray, useNarrow } from "./Tray"

async function send(file: File): Promise<ImageRef> {
  const response = await fetch("/api/media", { method: "POST", body: file })
  const answer = (await response.json().catch(() => ({}))) as { image?: ImageRef; message?: string }
  if (!answer.image) throw new Error(answer.message ?? "No pudimos subir la imagen. Inténtalo de nuevo.")
  return answer.image
}

type State = { readonly sending?: string; readonly problem?: string }

/** Sends one picture at a time, and shows the picture of the person while it travels. */
function useUpload(done: (image: ImageRef) => void) {
  const [state, setState] = useState<State>({})
  const take = async (file: File | null | undefined) => {
    if (!file || state.sending) return
    const sending = URL.createObjectURL(file)
    setState({ sending })
    try {
      done(await send(file))
      setState({})
    } catch (cause) {
      const offline = cause instanceof TypeError
      setState({ problem: offline ? "No hay conexión. Inténtalo de nuevo." : (cause as Error).message })
    } finally {
      URL.revokeObjectURL(sending)
    }
  }
  return { ...state, take }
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
  const narrow = useNarrow()
  const [open, setOpen] = useState(false)
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const pick = (image: ImageRef) => {
    set(image)
    setOpen(false)
  }
  const { sending, problem, take } = useUpload(pick)
  return (
    <div className="field">
      <span className="labelLine">{label}</span>
      <div className="imageField">
        <button type="button" className="imageButton" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          {value ? <img key={value} src={imageUrl(value, 640)} alt="" /> : <Glyph icon={ImageAdd02Icon} />}
          <span>{value ? "Cambiar imagen" : "Elegir imagen"}</span>
        </button>
        {clear && value && (
          <Tool label="Quitar imagen" onClick={clear}>
            <Glyph icon={Delete02Icon} />
          </Tool>
        )}
      </div>
      <Tray
        open={open}
        setOpen={setOpen}
        title="Elige una imagen"
        className="library"
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          void take(event.dataTransfer.files[0])
        }}
        onPaste={(event) => void take(event.clipboardData.files[0])}
        actions={
          <Tool label="Cerrar" onClick={() => setOpen(false)}>
            <Glyph icon={Cancel01Icon} />
          </Tool>
        }
      >
        <div className="libraryBody">
          <input
            type="file"
            hidden
            ref={input}
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const [file] = event.target.files ?? []
              event.target.value = ""
              void take(file)
            }}
          />
          <button
            type="button"
            className="uploadTile"
            data-over={over || undefined}
            onClick={() => input.current?.click()}
            disabled={Boolean(sending)}
          >
            <span className="uploadSign">
              {sending ? <img src={sending} alt="" /> : <Glyph icon={Camera01Icon} />}
              {sending && <Glyph icon={Loading03Icon} className="turning" />}
            </span>
            <span>
              {sending ? "Subiendo…" : over ? "Suelta la imagen aquí" : "Subir una imagen"}
              <small>{narrow ? "De tus fotos o de la cámara" : "También puedes arrastrarla o pegarla aquí"}</small>
            </span>
          </button>
          {problem && (
            <p role="alert" className="problemLine">
              <span>{problem}</span>
            </p>
          )}
          <h3>Obras de dominio público</h3>
          <div className="artGrid">
            {artworkIds.map((id) => (
              <button type="button" key={id} aria-pressed={value === `art/${id}`} onClick={() => pick(`art/${id}`)}>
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
      </Tray>
    </div>
  )
}

"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"
import { Drawer } from "@base-ui/react/drawer"
import { Menu } from "@base-ui/react/menu"
import { Tooltip } from "@base-ui/react/tooltip"
import {
  ComputerIcon,
  LinkSquare02Icon,
  Loading03Icon,
  Logout03Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  Plant01Icon,
  Redo03Icon,
  RotateLeft01Icon,
  SmartPhone01Icon,
  Tick02Icon,
  Undo03Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons"
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react"
import { toast, Toaster } from "sonner"

import { emojisOf } from "@/page/emoji"
import { examples } from "@/page/examples"
import { Glyph } from "@/page/Glyph"
import { PageView } from "@/page/PageView"
import type { Page } from "@/page/schema"
import { EmojiContext } from "@/page/Text"
import { publishPage, signOut } from "@/server/actions"
import type { Published } from "@/server/store"

import "./editor.css"
import { readDraft, writeDraft } from "./draft"
import { useHistory } from "./history"
import { Inspector } from "./Inspector"
import { Morph } from "./Morph"
import { problemOf, type Problem } from "./problem"
import { Tool } from "./Tool"
import { useNarrow } from "./Tray"

/** What the editor asks before it drops the work of a person. */
type Question = { readonly kind: "discard" } | { readonly kind: "newer"; readonly newer: Published }

const reveal = (id: string) => {
  const stage = document.getElementById("stage")
  const part = stage?.querySelector(`[data-part="${CSS.escape(id)}"]`)
  if (!stage || !part) return
  const top = part.getBoundingClientRect().top - stage.getBoundingClientRect().top + stage.scrollTop - 40
  stage.scrollTo({ top: Math.max(0, top) })
}

export function Editor({ published, person }: { published: Published | null; person: string }) {
  const narrow = useNarrow()
  const [saved, setSaved] = useState(published)
  const start = published?.page ?? examples.personal.page
  const { value: page, change, undo, redo, reset, canUndo, canRedo } = useHistory<Page>(start)
  const [panel, setPanel] = useState<{ id: string; item?: string | undefined }>({ id: "home" })
  const [sheet, setSheet] = useState(false)
  const [preview, setPreview] = useState(false)
  const [phone, setPhone] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  // The question stays while its dialog closes, so the text does not change in front of the person.
  const [question, setQuestion] = useState<Question>({ kind: "discard" })
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const sheetPopup = useRef<HTMLDivElement>(null)
  const emojis = useMemo(() => emojisOf(page), [page])
  const changed = page !== (saved?.page ?? null)

  const restore = useEffectEvent(() => {
    const draft = readDraft()
    if (!draft) return
    change(draft.page)
    toast("Hemos recuperado tu borrador", { id: "draft", action: { label: "Descartar", onClick: discard } })
  })
  useEffect(() => restore(), [])
  // The first publish of a new page has no earlier page, so an example without a change is not a draft.
  useEffect(() => {
    if (page !== start) writeDraft(changed ? { base: saved?.version ?? null, page } : null)
  }, [page, changed, saved, start])

  const edit = useCallback(
    (next: Page, field?: string, session?: number) => {
      toast.dismiss("removed")
      setProblem(null)
      change(next, field, session)
    },
    [change],
  )
  const open = (id: string, item?: string, move = true) => {
    setPanel({ id, item })
    if (move) requestAnimationFrame(() => reveal(id))
  }
  const ask = (next: Question) => {
    setQuestion(next)
    setAsking(true)
  }
  const removed = (what: string) =>
    toast(what, { id: "removed", action: { label: "Deshacer", onClick: undo }, duration: 7000 })

  function discard() {
    writeDraft(null)
    reset(saved?.page ?? examples.personal.page)
    setAsking(false)
    setProblem(null)
    setPanel({ id: "home" })
  }

  async function publish(base = saved?.version ?? null) {
    const wrong = problemOf(page)
    if (wrong) {
      setPreview(false)
      setSheet(true)
      setProblem(wrong)
      open(wrong.panel, wrong.item)
      toast.error(wrong.message, { id: "publish" })
      return
    }
    setBusy(true)
    try {
      const result = await publishPage(page, base)
      if (result.status === "newer") return ask({ kind: "newer", newer: result.newer })
      if (result.status === "signed-out") {
        toast.error("Tu sesión terminó. El borrador está a salvo en este navegador.", {
          id: "publish",
          duration: Infinity,
          action: { label: "Entrar", onClick: () => location.assign("/acceso") },
        })
        return
      }
      setSaved({ version: result.version, page })
      writeDraft(null)
      toast.success("Página publicada", {
        id: "publish",
        action: { label: "Ver", onClick: () => window.open("/", "_blank", "noopener") },
      })
    } catch {
      toast.error("No pudimos publicar la página. Comprueba la conexión e inténtalo de nuevo.", { id: "publish" })
    } finally {
      setBusy(false)
    }
  }

  const press = useEffectEvent((event: KeyboardEvent) => {
    if (!(event.metaKey || event.ctrlKey) || asking) return
    // The writer has an undo of its own.
    if (event.target instanceof Element && event.target.closest(".tray")) return
    const key = event.key.toLowerCase()
    if (key === "z") {
      event.preventDefault()
      if (event.shiftKey) redo()
      else undo()
    }
    if (key === "s") {
      event.preventDefault()
      if (!busy) void publish()
    }
  })
  useEffect(() => {
    const listen = (event: KeyboardEvent) => press(event)
    window.addEventListener("keydown", listen)
    return () => window.removeEventListener("keydown", listen)
  }, [])

  const inspector = (
    <EmojiContext value={emojis}>
      <Inspector
        page={page}
        panel={panel.id}
        item={panel.item}
        problem={problem}
        open={open}
        change={edit}
        removed={removed}
      />
    </EmojiContext>
  )
  const historyTools = (
    <>
      <Tool label="Deshacer" keys="⌘Z" disabled={!canUndo} onClick={undo}>
        <Glyph icon={Undo03Icon} />
      </Tool>
      <Tool label="Rehacer" keys="⇧⌘Z" disabled={!canRedo} onClick={redo}>
        <Glyph icon={Redo03Icon} />
      </Tool>
    </>
  )
  const publishState = busy ? "busy" : changed ? "changed" : "published"
  const publishButton = (
    <button
      type="button"
      className="solid publish"
      data-state={publishState}
      disabled={!changed || busy}
      aria-busy={busy}
      aria-label={{ busy: "Publicando", changed: "Publicar", published: "Publicada" }[publishState]}
      onClick={() => publish()}
    >
      <span data-for="changed">Publicar</span>
      <span data-for="busy">
        <Glyph icon={Loading03Icon} className="turning" />
      </span>
      <span data-for="published">
        <Glyph icon={Tick02Icon} />
        Publicada
      </span>
    </button>
  )

  return (
    <Tooltip.Provider delay={500} closeDelay={0} timeout={300}>
      <div className="studio">
        <div className="toolbar">
          <Menu.Root modal={false}>
            <Menu.Trigger className="tool" aria-label="Más opciones">
              <Glyph icon={MoreHorizontalIcon} />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner className="menuPosition" sideOffset={6} align="start">
                <Menu.Popup className="menu">
                  <Menu.LinkItem className="menuItem" href="/" target="_blank">
                    <Glyph icon={LinkSquare02Icon} />
                    <span>Abrir la página publicada</span>
                  </Menu.LinkItem>
                  <Menu.Item className="menuItem" disabled={!changed} onClick={() => ask({ kind: "discard" })}>
                    <Glyph icon={RotateLeft01Icon} />
                    <span>Descartar los cambios</span>
                  </Menu.Item>
                  <Menu.Separator className="menuLine" />
                  <Menu.Group>
                    <Menu.GroupLabel className="menuLabel">Empezar con un ejemplo</Menu.GroupLabel>
                    {Object.entries(examples).map(([id, example]) => (
                      <Menu.Item
                        key={id}
                        className="menuItem"
                        onClick={() => {
                          edit(example.page)
                          open("home")
                          toast(`Ejemplo «${example.label}»`, { action: { label: "Deshacer", onClick: undo } })
                        }}
                      >
                        <Glyph icon={Plant01Icon} />
                        <span>{example.label}</span>
                      </Menu.Item>
                    ))}
                  </Menu.Group>
                  <Menu.Separator className="menuLine" />
                  <Menu.Item className="menuItem" onClick={() => signOut()}>
                    <Glyph icon={Logout03Icon} />
                    <span>
                      Cerrar sesión
                      <small>{person}</small>
                    </span>
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
          <span className="stretch" />
          {historyTools}
          {!narrow && (
            <Tool
              label={phone ? "Vista de escritorio" : "Vista de móvil"}
              aria-pressed={phone}
              onClick={() => setPhone(!phone)}
            >
              <Morph icon={phone ? ComputerIcon : SmartPhone01Icon} />
            </Tool>
          )}
          <button
            type="button"
            className="softButton"
            onClick={() => {
              if (narrow) setSheet(true)
              else setPreview(!preview)
            }}
          >
            <Morph icon={narrow || preview ? PencilEdit02Icon : ViewIcon} />
            {narrow || preview ? "Editar" : "Probar"}
          </button>
          {publishButton}
        </div>
        <div className="desk">
          {!narrow && !preview && <aside className="desktopPanel">{inspector}</aside>}
          <div className={phone && !narrow ? "canvas phone" : "canvas"} data-sheet={(narrow && sheet) || undefined}>
            <PageView
              page={page}
              emojis={emojis}
              framed
              {...(!preview && {
                onSelect: (part: string, item: string | undefined) => {
                  open(part, item, false)
                  setSheet(true)
                },
              })}
            />
          </div>
        </div>
        <Drawer.Root open={narrow && sheet} onOpenChange={setSheet} swipeDirection="down">
          <Drawer.VirtualKeyboardProvider>
            <Drawer.Portal>
              <Drawer.Backdrop className="editorVeil light" />
              <Drawer.Viewport className="editorPlacement bottom">
                <Drawer.Popup className="mobilePanel" ref={sheetPopup} initialFocus={sheetPopup}>
                  <div className="grip" aria-hidden="true" />
                  <div className="mobileTools">
                    <Drawer.Close className="tool" aria-label="Ver la página">
                      <Glyph icon={ViewIcon} />
                    </Drawer.Close>
                    <Drawer.Title>Editar página</Drawer.Title>
                    <span className="stretch" />
                    {historyTools}
                    {publishButton}
                  </div>
                  <Drawer.Content className="drawerBody">{inspector}</Drawer.Content>
                </Drawer.Popup>
              </Drawer.Viewport>
            </Drawer.Portal>
          </Drawer.VirtualKeyboardProvider>
        </Drawer.Root>
        <AlertDialog.Root open={asking} onOpenChange={setAsking}>
          <AlertDialog.Portal>
            <AlertDialog.Backdrop className="editorVeil" />
            <AlertDialog.Viewport className="editorPlacement">
              <AlertDialog.Popup className="confirm">
                {question.kind === "newer" ? (
                  <>
                    <AlertDialog.Title>Otra persona publicó antes</AlertDialog.Title>
                    <AlertDialog.Description>
                      La página cambió mientras la editabas. Puedes ver la versión publicada o poner la tuya en su
                      lugar.
                    </AlertDialog.Description>
                    <div className="actions">
                      <button
                        type="button"
                        className="softButton"
                        onClick={() => {
                          setSaved(question.newer)
                          reset(question.newer.page)
                          writeDraft(null)
                          setAsking(false)
                          open("home")
                        }}
                      >
                        Ver la publicada
                      </button>
                      <button
                        type="button"
                        className="solid danger"
                        onClick={() => {
                          setSaved(question.newer)
                          setAsking(false)
                          void publish(question.newer.version)
                        }}
                      >
                        Publicar la mía
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertDialog.Title>¿Descartar los cambios?</AlertDialog.Title>
                    <AlertDialog.Description>
                      Volverás a la última página publicada. No podrás recuperar este borrador.
                    </AlertDialog.Description>
                    <div className="actions">
                      <AlertDialog.Close className="softButton">Seguir editando</AlertDialog.Close>
                      <button type="button" className="solid danger" onClick={discard}>
                        Descartar
                      </button>
                    </div>
                  </>
                )}
              </AlertDialog.Popup>
            </AlertDialog.Viewport>
          </AlertDialog.Portal>
        </AlertDialog.Root>
        <Toaster
          position={narrow ? "top-center" : "bottom-center"}
          offset={22}
          mobileOffset={{ top: 64 }}
          visibleToasts={2}
        />
      </div>
    </Tooltip.Provider>
  )
}

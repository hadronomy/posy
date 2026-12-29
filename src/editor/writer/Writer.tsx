"use client"

import { Popover } from "@base-ui/react/popover"
import { Toolbar } from "@base-ui/react/toolbar"
import {
  ArrowLeft02Icon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Link01Icon,
  Redo03Icon,
  SmileIcon,
  TextBoldIcon,
  TextItalicIcon,
  Tick02Icon,
  Undo03Icon,
  Unlink01Icon,
} from "@hugeicons/core-free-icons"
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react"
import { lazy, Suspense, useId, useState, type FormEvent } from "react"

import { Glyph, type IconShapes } from "@/page/Glyph"
import { isLink, toLink } from "@/page/links"

import { Below } from "../Field"
import { LinkSign } from "../LinkSign"
import { Tip } from "../Tool"
import { useNarrow } from "../Tray"
import { fromDocument, toDocument } from "./document"
import { extensionsFor } from "./extensions"
import { focusOn } from "./focus"

const EmojiPicker = lazy(() => import("./EmojiPicker"))

const command = () => (/Mac|iP/.test(navigator.platform) ? "⌘" : "Ctrl ")

function Button({
  label,
  icon,
  keys,
  on,
  press,
  disabled = false,
}: {
  label: string
  icon: IconShapes
  keys?: string
  /** The state of a format, and nothing for a button that has no state. */
  on?: boolean
  press: () => void
  disabled?: boolean
}) {
  return (
    <Tip label={label} keys={keys && command() + keys}>
      <Toolbar.Button className="format" aria-label={label} aria-pressed={on} disabled={disabled} onClick={press}>
        <Glyph icon={icon} />
      </Toolbar.Button>
    </Tip>
  )
}

/** The bar becomes a field for the address, so nothing opens over the text or under the keyboard. */
function LinkLine({ editor, current, close }: { editor: Editor; current: string; close: () => void }) {
  const [typed, setTyped] = useState(current)
  const [wrong, setWrong] = useState(false)
  const below = useId()
  const url = toLink(typed)
  const apply = (event: FormEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isLink(url)) return setWrong(true)
    const chain = editor.chain().focus().extendMarkRange("link")
    // Without a selected text, the address itself is the text.
    if (editor.state.selection.empty && !current)
      chain
        .insertContent({ type: "text", text: typed.trim(), marks: [{ type: "link", attrs: { href: url } }] })
        .unsetMark("link")
        .run()
    else chain.setLink({ href: url }).run()
    close()
  }
  const back = () => {
    editor.commands.focus()
    close()
  }
  return (
    <form className="linkForm" noValidate onSubmit={apply}>
      <Below id={below} problem={wrong ? "Escribe una web, un correo o un teléfono." : undefined} />
      <div className="linkLine">
        <button type="button" className="format" aria-label="Volver al texto" onClick={back}>
          <Glyph icon={ArrowLeft02Icon} />
        </button>
        <span className={wrong ? "address wrong" : "address"}>
          <LinkSign url={url} />
          <input
            ref={focusOn}
            aria-label="Dirección del enlace"
            aria-invalid={wrong}
            aria-describedby={wrong ? below : undefined}
            placeholder="Web, correo o teléfono"
            inputMode="url"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            value={typed}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return
              // Escape goes back to the text, and the next one closes the writer.
              event.stopPropagation()
              back()
            }}
            onChange={(event) => {
              setTyped(event.target.value)
              setWrong(false)
            }}
          />
        </span>
        {current && (
          <button
            type="button"
            className="format"
            aria-label="Quitar el enlace"
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run()
              close()
            }}
          >
            <Glyph icon={Unlink01Icon} />
          </button>
        )}
        <button type="submit" className="format apply" aria-label="Poner el enlace" disabled={!typed.trim()}>
          <Glyph icon={Tick02Icon} />
        </button>
      </div>
    </form>
  )
}

function Bar({ editor, links }: { editor: Editor; links: boolean }) {
  const narrow = useNarrow()
  const [linking, setLinking] = useState(false)
  const now = useEditorState({
    editor,
    selector: () => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      bullet: editor.isActive("bulletList"),
      number: editor.isActive("orderedList"),
      link: links ? ((editor.getAttributes("link").href as string | undefined) ?? "") : "",
      linked: links && editor.isActive("link"),
      undo: editor.can().undo(),
      redo: editor.can().redo(),
    }),
  })
  const run = () => editor.chain().focus()
  return (
    <div className="writerBar" data-linking={linking || undefined}>
      {linking ? (
        <LinkLine editor={editor} current={now.link} close={() => setLinking(false)} />
      ) : (
        <Toolbar.Root
          className="formats"
          aria-label="Formato"
          // A press on a button must not take the focus from the text, or a phone closes its keyboard.
          onMouseDown={(event) => event.preventDefault()}
        >
          <Button label="Negrita" icon={TextBoldIcon} keys="B" on={now.bold} press={() => run().toggleBold().run()} />
          <Button
            label="Cursiva"
            icon={TextItalicIcon}
            keys="I"
            on={now.italic}
            press={() => run().toggleItalic().run()}
          />
          {links && <Button label="Enlace" icon={Link01Icon} on={now.linked} press={() => setLinking(true)} />}
          <Button
            label="Lista"
            icon={LeftToRightListBulletIcon}
            on={now.bullet}
            press={() => run().toggleBulletList().run()}
          />
          <Button
            label="Lista con números"
            icon={LeftToRightListNumberIcon}
            on={now.number}
            press={() => run().toggleOrderedList().run()}
          />
          {!narrow && (
            <Popover.Root>
              <Tip label="Emoji">
                <Toolbar.Button className="format" aria-label="Emoji" render={<Popover.Trigger />}>
                  <Glyph icon={SmileIcon} />
                </Toolbar.Button>
              </Tip>
              <Popover.Portal>
                <Popover.Positioner className="menuPosition" side="top" align="start" sideOffset={12} alignOffset={-60}>
                  <Popover.Popup className="menu emojiMenu" finalFocus={false}>
                    <Suspense>
                      <EmojiPicker pick={(emoji) => run().insertContent(emoji).run()} />
                    </Suspense>
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>
          )}
          <span className="stretch" />
          <Button label="Deshacer" icon={Undo03Icon} keys="Z" disabled={!now.undo} press={() => run().undo().run()} />
          <Button label="Rehacer" icon={Redo03Icon} keys="⇧Z" disabled={!now.redo} press={() => run().redo().run()} />
        </Toolbar.Root>
      )}
    </div>
  )
}

/** The text on the paper of the page, with its formats below it. */
export default function Writer({
  label,
  value,
  set,
  links,
  placeholder,
  ready,
}: {
  label: string
  value: string
  set: (value: string) => void
  links: boolean
  placeholder: string
  ready: () => void
}) {
  const [extensions] = useState(() => extensionsFor(placeholder, links))
  const editor = useEditor({
    immediatelyRender: true,
    extensions,
    content: toDocument(value),
    autofocus: "end",
    editorProps: {
      attributes: { class: "writing prose", role: "textbox", "aria-label": label, "aria-multiline": "true" },
    },
    onCreate: ready,
    onUpdate: ({ editor: self }) => set(fromDocument(self.getJSON())),
  })
  return (
    <>
      <div className="paperScroll" data-base-ui-swipe-ignore="">
        <EditorContent editor={editor} className="paperText" />
      </div>
      <Bar editor={editor} links={links} />
    </>
  )
}

"use client"

import { Collapsible } from "@base-ui/react/collapsible"
import { Menu } from "@base-ui/react/menu"
import { Tabs } from "@base-ui/react/tabs"
import {
  ArrowLeft02Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Delete02Icon,
  Globe02Icon,
  PencilEdit02Icon,
  PlusSignIcon,
  Tick02Icon,
  UserIcon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons"
import { useEffect, useMemo, useRef, useState } from "react"

import { Glyph } from "@/page/Glyph"
import { imageUrl } from "@/page/images"
import { colors } from "@/page/PageView"
import { limits, networkIds, networks, type Block, type ListBlock, type Page } from "@/page/schema"
import { templateIds, templates, variantOf } from "@/page/templates"

import { EndingPicker } from "./EndingPicker"
import { Field, LinkField } from "./Field"
import { blockSpecs, itemSpecs, summary, type FieldSpec } from "./fields"
import { ImageField } from "./ImageField"
import { LookPicker } from "./LookPicker"
import { Morph } from "./Morph"
import { Options } from "./Options"
import { PictureEditor } from "./PictureEditor"
import type { Problem } from "./problem"
import { PaperContext, ProseField } from "./ProseField"
import { SortableList, SortableRow } from "./SortableList"
import { Tool } from "./Tool"
import { Tray, useNarrow } from "./Tray"

export interface InspectorProps {
  readonly page: Page
  /** `home`, `design`, `profile`, `picture`, `social`, or the id of a block. */
  readonly panel: string
  readonly item: string | undefined
  readonly problem: Problem | null
  readonly open: (panel: string, item?: string) => void
  readonly change: (page: Page, field?: string, session?: number) => void
  /** Says that something is gone, and offers to bring it back. */
  readonly removed: (what: string) => void
}

type Fields = Readonly<Record<string, unknown>>

/** The tables in `fields.ts` name the keys, and the schema examines the result before a publish. */
function Fields({
  specs,
  value,
  set,
  problem,
}: {
  specs: ReadonlyArray<FieldSpec>
  value: Fields
  set: (key: string, next: string, session?: number) => void
  problem: Problem | null
}) {
  return specs.map(({ key, label, kind, ...rest }) => {
    if (kind === "image")
      return <ImageField key={key} label={label} value={value[key] as never} set={(image) => set(key, image)} />
    const field = {
      ...rest,
      name: key,
      label,
      value: String(value[key] ?? ""),
      set: (next: string, session?: number) => set(key, next, session),
      problem: problem?.field === key ? problem.message : undefined,
    }
    if (kind === "url") return <LinkField key={key} {...field} />
    if (kind === "text") return <Field key={key} {...field} />
    return <ProseField key={key} {...field} links={kind === "prose"} />
  })
}

function Items({
  block,
  item: openItem,
  problem,
  open,
  replace,
  removed,
}: {
  block: ListBlock
  item: string | undefined
  problem: Problem | null
  open: InspectorProps["open"]
  replace: (block: Block, field?: string, session?: number) => void
  removed: (what: string) => void
}) {
  const spec = itemSpecs[block.type]
  type Item = ListBlock["items"][number]
  const items = block.items as Item[]
  const put = (next: Item[], field?: string, session?: number) =>
    replace({ ...block, items: next } as Block, field, session)
  const add = () => {
    const item = spec.blank()
    put([...items, item])
    open(block.id, item.id)
  }
  return (
    <>
      <SortableList items={items} nameOf={(item) => item.title || "sin título"} onOrder={(next) => put(next)}>
        {items.map((item) => {
          const expanded = item.id === openItem
          const wrong = problem?.item === item.id
          return (
            <SortableRow key={item.id} id={item.id} name={item.title || "sin título"}>
              <Collapsible.Root
                className="foldable"
                open={expanded}
                onOpenChange={(next) => open(block.id, next ? item.id : undefined)}
              >
                <Collapsible.Trigger className="openItem">
                  {"image" in item && <img src={imageUrl(item.image, 640)} alt="" />}
                  <span className={item.hidden ? "muted" : undefined}>
                    {item.title || "Sin título"}
                    {(item.hidden || wrong) && <small>{wrong ? problem.message : "Oculto"}</small>}
                  </span>
                  <Glyph icon={ArrowRight01Icon} />
                </Collapsible.Trigger>
                <Collapsible.Panel className="itemPanel">
                  <div className="itemFields">
                    <Fields
                      specs={spec.fields}
                      value={item}
                      problem={wrong ? problem : null}
                      set={(key, next, session) =>
                        put(
                          items.map((each) => (each.id === item.id ? ({ ...each, [key]: next } as Item) : each)),
                          `${item.id}.${key}`,
                          session,
                        )
                      }
                    />
                    <div className="actions">
                      <Tool
                        label={item.hidden ? "Mostrar" : "Ocultar"}
                        onClick={() =>
                          put(items.map((each) => (each.id === item.id ? { ...each, hidden: !each.hidden } : each)))
                        }
                      >
                        <Morph icon={item.hidden ? ViewOffSlashIcon : ViewIcon} />
                      </Tool>
                      <span className="stretch" />
                      <button
                        type="button"
                        className="removeButton"
                        onClick={() => {
                          put(items.filter((each) => each.id !== item.id))
                          open(block.id)
                          removed(item.title ? `«${item.title}» eliminado` : "Elemento eliminado")
                        }}
                      >
                        <Glyph icon={Delete02Icon} />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </Collapsible.Panel>
              </Collapsible.Root>
            </SortableRow>
          )
        })}
      </SortableList>
      <button type="button" className="addButton" onClick={add}>
        <Glyph icon={PlusSignIcon} />
        {spec.add}
      </button>
    </>
  )
}

/** A menu beside the button in a wide window, and a sheet in a narrow one. */
function AddBlock({ add }: { add: (block: Block) => void }) {
  const narrow = useNarrow()
  const [open, setOpen] = useState(false)
  const specs = Object.values(blockSpecs)
  const label = (
    <>
      <Glyph icon={PlusSignIcon} />
      Añadir bloque
    </>
  )
  const choice = ({ name, about, icon }: (typeof specs)[number]) => (
    <>
      <Glyph icon={icon} />
      <span>
        {name}
        <small>{about}</small>
      </span>
    </>
  )
  if (narrow)
    return (
      <>
        <button type="button" className="addButton" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          {label}
        </button>
        <Tray
          open={open}
          setOpen={setOpen}
          title="Añadir bloque"
          actions={
            <Tool label="Cerrar" onClick={() => setOpen(false)}>
              <Glyph icon={Cancel01Icon} />
            </Tool>
          }
        >
          <div className="blockChoices">
            {specs.map((spec) => (
              <button
                type="button"
                key={spec.name}
                className="menuItem"
                onClick={() => {
                  setOpen(false)
                  add(spec.blank())
                }}
              >
                {choice(spec)}
              </button>
            ))}
          </div>
        </Tray>
      </>
    )
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="addButton">{label}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="menuPosition" sideOffset={6} align="start">
          <Menu.Popup className="menu">
            {specs.map((spec) => (
              <Menu.Item key={spec.name} className="menuItem" onClick={() => add(spec.blank())}>
                {choice(spec)}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function Home({ page, open, change }: InspectorProps) {
  const count = networkIds.filter((id) => page.social[id]).length
  return (
    <>
      <button type="button" className="identity" onClick={() => open("profile")}>
        {page.picture.image ? <img alt="" src={imageUrl(page.picture.image, 640)} /> : <Glyph icon={UserIcon} />}
        <span>
          {page.name || "Sin nombre"}
          <small>{page.location || "Editar perfil"}</small>
        </span>
        <Glyph icon={PencilEdit02Icon} />
      </button>
      <button type="button" className="outlineItem" onClick={() => open("social")}>
        <Glyph icon={Globe02Icon} />
        <span>
          Redes sociales
          <small>{count === 0 ? "Ninguna" : count === 1 ? "1 red" : `${count} redes`}</small>
        </span>
        <Glyph icon={ArrowRight01Icon} />
      </button>
      <h3>Bloques</h3>
      <SortableList
        items={page.blocks}
        nameOf={(block) => blockSpecs[block.type].name}
        onOrder={(blocks) => change({ ...page, blocks })}
      >
        {page.blocks.map((block) => {
          const { icon, name } = blockSpecs[block.type]
          return (
            <SortableRow key={block.id} id={block.id} name={`${name}: ${summary(block)}`}>
              <button type="button" className="openItem" onClick={() => open(block.id)}>
                <Glyph icon={icon} />
                <span className={block.hidden ? "muted" : undefined}>
                  {name}
                  <small>{block.hidden ? "Oculto" : summary(block) || "Vacío"}</small>
                </span>
                <Glyph icon={ArrowRight01Icon} />
              </button>
            </SortableRow>
          )
        })}
      </SortableList>
      <AddBlock
        add={(block) => {
          change({ ...page, blocks: [...page.blocks, block] })
          open(block.id)
        }}
      />
      <p className="subtle">También puedes tocar cualquier parte de la página para editarla.</p>
    </>
  )
}

function Design({ page, change }: InspectorProps) {
  return (
    <>
      <h3>Plantilla</h3>
      <div className="looksGrid">
        {templateIds.map((id) => (
          <button
            type="button"
            key={id}
            aria-pressed={id === page.template}
            onClick={() => change({ ...page, template: id, variant: 0 })}
          >
            <img alt="" src={imageUrl(templates[id].variants[0].art, 640)} />
            <span>
              {templates[id].name}
              {id === page.template && <Glyph icon={Tick02Icon} />}
            </span>
            <small>{templates[id].use}</small>
          </button>
        ))}
      </div>
      <h3>Colores</h3>
      <div className="tones">
        {templates[page.template].variants.map(({ name, ink, paper, accent }, index) => (
          <button
            type="button"
            key={name}
            aria-pressed={index === page.variant}
            onClick={() => change({ ...page, variant: index })}
          >
            <span className="palette">
              {[ink, paper, accent].map((color, at) => (
                <i key={at} style={{ background: color }} />
              ))}
            </span>
            {name}
            {index === page.variant && <Glyph icon={Tick02Icon} />}
          </button>
        ))}
      </div>
      {page.template !== "market" && page.template !== "index" && (
        <>
          <h3>Fondo</h3>
          <ImageField
            label="Una imagen tuya en lugar de la obra"
            value={page.cover}
            set={(cover) => change({ ...page, cover })}
            clear={() => {
              const { cover: _, ...rest } = page
              change(rest)
            }}
          />
        </>
      )}
      <EndingPicker page={page} change={change} />
      <h3>Títulos de sección</h3>
      <Options
        label="Títulos de sección"
        value={page.headings}
        options={{ template: "De la plantilla", plain: "Simples" }}
        set={(headings) => change({ ...page, headings })}
      />
      <h3>Idioma de la página</h3>
      <Options
        label="Idioma de la página"
        value={page.language}
        options={{ es: "Español", en: "Inglés" }}
        set={(language) => change({ ...page, language })}
      />
    </>
  )
}

function Profile({ page, change, open, problem }: InspectorProps) {
  const wrong = (key: string) => (problem?.panel === "profile" && problem.field === key ? problem.message : undefined)
  const field = (key: "name" | "bio" | "location" | "email" | "seal", label: string) => ({
    name: key,
    label,
    value: page[key],
    max: key === "email" ? undefined : limits[key],
    problem: wrong(key),
    set: (value: string, session?: number) => change({ ...page, [key]: value }, key, session),
  })
  return (
    <>
      <button type="button" className="outlineItem pictureItem" onClick={() => open("picture")}>
        {page.picture.image ? <img alt="" src={imageUrl(page.picture.image, 640)} /> : <Glyph icon={UserIcon} />}
        <span>
          Foto de perfil
          <small>{page.picture.image ? "Cambiar o encuadrar" : "Añadir una foto o un logo"}</small>
        </span>
        <Glyph icon={ArrowRight01Icon} />
      </button>
      <Field {...field("name", "Nombre")} />
      <ProseField {...field("bio", "Biografía")} links placeholder="Cuenta quién eres y qué haces" />
      <Field {...field("location", "Ubicación")} />
      <Field {...field("email", "Correo electrónico")} kind="email" />
      <Field {...field("seal", "Texto del sello")} hint="Un sello redondo que abre un correo. Sin texto, no aparece." />
    </>
  )
}

function Social({ page, change, problem }: InspectorProps) {
  return (
    <>
      <p className="subtle">Escribe el nombre de la cuenta o pega su dirección. Un campo vacío oculta el icono.</p>
      {networkIds.map((id) => (
        <LinkField
          key={id}
          network={id}
          name={id}
          label={networks[id]}
          placeholder={id === "whatsapp" ? "Número de teléfono" : "@cuenta"}
          value={page.social[id] ?? ""}
          problem={problem?.panel === "social" && problem.field === id ? problem.message : undefined}
          set={(value) => {
            const { [id]: _, ...rest } = page.social
            change({ ...page, social: value ? { ...rest, [id]: value } : rest }, `social.${id}`)
          }}
        />
      ))}
    </>
  )
}

function BlockPanel({ block, ...props }: InspectorProps & { block: Block }) {
  const { page, change, open, problem, removed, item } = props
  const replace = (next: Block, field?: string, session?: number) =>
    change({ ...page, blocks: page.blocks.map((each) => (each.id === block.id ? next : each)) }, field, session)
  return (
    <>
      <Fields
        specs={blockSpecs[block.type].fields}
        value={block}
        problem={problem?.panel === block.id && !problem.item ? problem : null}
        set={(key, next, session) => replace({ ...block, [key]: next } as Block, `${block.id}.${key}`, session)}
      />
      {"items" in block && <Items {...{ block, item, problem, open, replace, removed }} />}
      {block.type === "projects" && <LookPicker page={page} block={block} set={replace} />}
      <div className="blockActions">
        <button type="button" className="softButton" onClick={() => replace({ ...block, hidden: !block.hidden })}>
          <Morph icon={block.hidden ? ViewIcon : ViewOffSlashIcon} />
          {block.hidden ? "Mostrar bloque" : "Ocultar bloque"}
        </button>
        <button
          type="button"
          className="removeButton"
          onClick={() => {
            change({ ...page, blocks: page.blocks.filter((each) => each.id !== block.id) })
            open("home")
            removed(`${blockSpecs[block.type].name}: bloque eliminado`)
          }}
        >
          <Glyph icon={Delete02Icon} />
          Eliminar
        </button>
      </div>
    </>
  )
}

const titles: Readonly<Record<string, string>> = {
  profile: "Perfil",
  picture: "Foto de perfil",
  social: "Redes sociales",
}

const depthOf = (view: string) => (view === "home" ? 0 : view === "picture" ? 2 : 1)

export function Inspector(props: InspectorProps) {
  const { page, panel, item, open, change, problem } = props
  const scroll = useRef<HTMLDivElement>(null)
  const block = page.blocks.find((each) => each.id === panel)
  // An undo can remove the block that is open.
  const view = block || panel in titles || panel === "design" ? panel : "home"
  // A deeper panel comes from the right, and the way back goes to the left.
  const [last, setLast] = useState({ view, back: false })
  if (last.view !== view) setLast({ view, back: depthOf(view) < depthOf(last.view) })
  const paper = useMemo(() => colors(variantOf(page.template, page.variant)), [page.template, page.variant])
  useEffect(() => {
    if (!item || view === "home") {
      scroll.current?.scrollTo(0, 0)
      return
    }
    // The panel of the item opens in this time, and only then has its full height.
    const wait = setTimeout(() => {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches
      const row = scroll.current?.querySelector(".foldable[data-open]")
      row?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" })
    }, 230)
    return () => clearTimeout(wait)
  }, [view, item])
  useEffect(() => {
    if (problem) scroll.current?.querySelector<HTMLElement>("[aria-invalid=true], button[data-wrong]")?.focus()
  }, [problem])
  return (
    <PaperContext value={paper}>
      <Tabs.Root
        value={view === "design" ? "design" : "content"}
        onValueChange={(tab) => open(tab === "design" ? "design" : "home")}
        className="inspector"
      >
        <Tabs.List className="segments" aria-label="Editor" activateOnFocus>
          <Tabs.Tab value="content">Contenido</Tabs.Tab>
          <Tabs.Tab value="design">Diseño</Tabs.Tab>
          <Tabs.Indicator className="thumbTab" />
        </Tabs.List>
        <div className="scrollFields" ref={scroll}>
          <Tabs.Panel value="content" key={view} className="turn" data-back={last.back || undefined}>
            {view === "home" ? (
              <Home {...props} />
            ) : (
              <>
                <div className="sectionTitle">
                  <Tool label="Volver" onClick={() => open(view === "picture" ? "profile" : "home")}>
                    <Glyph icon={ArrowLeft02Icon} />
                  </Tool>
                  <h2>{block ? blockSpecs[block.type].name : titles[view]}</h2>
                </div>
                {block && <BlockPanel key={block.id} {...props} block={block} />}
                {view === "profile" && <Profile {...props} />}
                {view === "social" && <Social {...props} />}
                {view === "picture" && (
                  <PictureEditor page={page} set={(picture, field) => change({ ...page, picture }, field)} />
                )}
              </>
            )}
          </Tabs.Panel>
          <Tabs.Panel value="design">
            <Design {...props} />
          </Tabs.Panel>
        </div>
      </Tabs.Root>
    </PaperContext>
  )
}

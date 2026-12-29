"use client"

import { Dialog } from "@base-ui/react/dialog"
import { Drawer } from "@base-ui/react/drawer"
import useEmblaCarousel from "embla-carousel-react"
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react"

import type { Popup } from "./Blocks"
import { imageSources } from "./images"
import { Icon } from "./marks"
import { plainOf } from "./markup"
import { Prose } from "./Prose"
import type { ImageRef, Page } from "./schema"
import type { Words } from "./words"

import { Text } from "./Text"

interface Photo {
  readonly id: string
  readonly image: ImageRef
  readonly title: string
  readonly detail: string
}

/** Every picture that opens large, in the order of the page. */
export function photosOf(page: Page): ReadonlyArray<Photo> {
  return page.blocks
    .filter((block) => !block.hidden)
    .flatMap((block): Photo[] => {
      if (block.type === "feature")
        return block.url ? [] : [{ id: block.id, image: block.image, title: block.title, detail: plainOf(block.text) }]
      if (block.type === "projects")
        return block.items.flatMap(({ hidden, id, image, title, detail }) =>
          hidden ? [] : [{ id, image, title, detail }],
        )
      if (block.type === "gallery")
        return block.items.flatMap(({ hidden, id, image, title, url }) =>
          hidden || url ? [] : [{ id, image, title, detail: "" }],
        )
      return []
    })
}

/** A query of the browser, and `false` on the server. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (change) => {
      const media = matchMedia(query)
      media.addEventListener("change", change)
      return () => media.removeEventListener("change", change)
    },
    () => matchMedia(query).matches,
    () => false,
  )
}

type Title = typeof Dialog.Title

function Gallery({
  photos,
  start,
  Title,
  word,
}: {
  photos: ReadonlyArray<Photo>
  start: number
  Title: Title
  word: Words
}) {
  const still = useMedia("(prefers-reduced-motion: reduce)")
  const [at, setAt] = useState(start)
  const [rail, carousel] = useEmblaCarousel({
    startIndex: start,
    loop: photos.length > 1,
    watchFocus: false,
    duration: 20,
  })
  useEffect(() => {
    if (!carousel) return
    const select = () => setAt(carousel.selectedScrollSnap())
    // A person who presses the arrow keys repeats them fast, so the picture changes without a movement.
    const press = (event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
      if (!step) return
      event.preventDefault()
      const count = carousel.scrollSnapList().length
      carousel.scrollTo((carousel.selectedScrollSnap() + step + count) % count, true)
    }
    carousel.on("select", select)
    // The dialog keeps the arrow keys for itself, so this listens before it.
    document.addEventListener("keydown", press, { capture: true })
    return () => {
      carousel.off("select", select)
      document.removeEventListener("keydown", press, { capture: true })
    }
  }, [carousel])
  const photo = photos[at]
  return (
    <>
      <div className="rail" data-base-ui-swipe-ignore="" ref={rail}>
        <div>
          {photos.map((each, index) => (
            <div className="slide" key={each.id} aria-hidden={index !== at}>
              <img
                alt={each.title}
                draggable={false}
                {...imageSources(each.image, "(max-width: 760px) 100vw, 760px")}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="captionBar">
        <div aria-live="polite" aria-atomic="true">
          <Title>{photo && <Text>{photo.title}</Text>}</Title>
          {photo?.detail && (
            <p>
              <Text>{photo.detail}</Text>
            </p>
          )}
        </div>
        {photos.length > 1 && (
          <div className="pager">
            <button type="button" aria-label={word.previous} onClick={() => carousel?.scrollPrev(still)}>
              <Icon name="previous" />
            </button>
            <span>
              {at + 1} / {photos.length}
            </span>
            <button type="button" aria-label={word.next} onClick={() => carousel?.scrollNext(still)}>
              <Icon name="next" />
            </button>
          </div>
        )}
      </div>
    </>
  )
}

function Content({ popup, page, word, UI }: { popup: Popup; page: Page; word: Words; UI: typeof Dialog }) {
  if (popup.kind === "photo") {
    const photos = photosOf(page)
    const start = Math.max(
      0,
      photos.findIndex((photo) => photo.id === popup.id),
    )
    return <Gallery photos={photos} start={start} Title={UI.Title} word={word} />
  }
  if (popup.kind === "product") {
    const { image, title, price, text } = popup.item
    return (
      <>
        <img className="productShot" alt="" {...imageSources(image, "440px")} />
        <div className="popupCopy">
          <UI.Title>
            <Text>{title}</Text>
          </UI.Title>
          {price && (
            <p className="price">
              <Text>{price}</Text>
            </p>
          )}
          {text && (
            <div className="prose">
              <Prose>{text}</Prose>
            </div>
          )}
          {page.email && (
            <a className="response" href={`mailto:${page.email}?subject=${encodeURIComponent(word.about(title))}`}>
              <Icon name="email" />
              {word.ask}
            </a>
          )}
        </div>
      </>
    )
  }
  const { time, title, place, text } = popup.item
  return (
    <div className="popupCopy programme">
      <p className="when">
        <Icon name="time" />
        <Text>{popup.date ? `${popup.date} · ${time}` : time}</Text>
      </p>
      <UI.Title>
        <Text>{title}</Text>
      </UI.Title>
      {place && (
        <p className="where">
          <Icon name="place" />
          <Text>{place}</Text>
        </p>
      )}
      {text && (
        <div className="prose">
          <Prose>{text}</Prose>
        </div>
      )}
      <UI.Close className="response">
        <Icon name="back" />
        {word.back}
      </UI.Close>
    </div>
  )
}

/** A dialog in a wide window, and a sheet that a finger can pull down in a narrow one. */
export function Viewer({
  page,
  popup,
  open,
  close,
  trigger,
  word,
}: {
  page: Page
  popup: Popup | null
  open: boolean
  close: () => void
  trigger: RefObject<HTMLElement | null>
  word: Words
}) {
  const narrow = useMedia("(max-width: 584px)")
  const dismiss = useRef<HTMLButtonElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  // The two components have the same parts, and only the sheet adds the swipe.
  const UI = (narrow ? Drawer : Dialog) as typeof Dialog
  const body = popup && <Content popup={popup} page={page} word={word} UI={UI} />
  return (
    <div className="layer" ref={layer}>
      <UI.Root open={open} onOpenChange={(next) => !next && close()}>
        <UI.Portal container={layer}>
          <UI.Backdrop className="veil" />
          <UI.Viewport className={`placement ${narrow ? "bottom" : "center"}`}>
            <UI.Popup
              className={`surface ${popup?.kind === "photo" ? "photos" : "infoCard"}`}
              initialFocus={dismiss}
              finalFocus={trigger}
            >
              {narrow && <div className="grip" aria-hidden="true" />}
              <UI.Close aria-label={word.close} ref={dismiss} className="dismiss">
                <Icon name="close" />
              </UI.Close>
              {narrow ? <Drawer.Content className="sheetBody">{body}</Drawer.Content> : body}
            </UI.Popup>
          </UI.Viewport>
        </UI.Portal>
      </UI.Root>
    </div>
  )
}

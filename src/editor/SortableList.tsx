"use client"

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { DragDropVerticalIcon } from "@hugeicons/core-free-icons"
import { useId, type ReactNode } from "react"

import { Glyph } from "@/page/Glyph"

interface Entry {
  readonly id: string
}

export function SortableRow({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })
  return (
    <div
      ref={setNodeRef}
      className={isDragging ? "sortable dragging" : "sortable"}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <button
        type="button"
        className="dragHandle"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Mover ${name}`}
      >
        <Glyph icon={DragDropVerticalIcon} />
      </button>
      {children}
    </div>
  )
}

/** A list that a finger, a mouse or the keyboard can put in order. */
export function SortableList<Item extends Entry>({
  items,
  nameOf,
  onOrder,
  children,
}: {
  items: ReadonlyArray<Item>
  nameOf: (item: Item) => string
  onOrder: (items: Item[]) => void
  children: ReactNode
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const place = (id: string | number) => items.findIndex((item) => item.id === id)
  const name = (id: string | number) => {
    const item = items[place(id)]
    return item ? nameOf(item) : ""
  }
  const at = (id: string | number, over: string | number) =>
    `${name(id)}, posición ${place(over) + 1} de ${items.length}.`
  const announcements: Announcements = {
    onDragStart: ({ active }) => at(active.id, active.id),
    onDragOver: ({ active, over }) => at(active.id, (over ?? active).id),
    onDragEnd: ({ active, over }) => `${name(active.id)}, en la posición ${place((over ?? active).id) + 1}.`,
    onDragCancel: ({ active }) => `${name(active.id)} vuelve a su sitio.`,
  }
  return (
    <DndContext
      id={useId()}
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            "Pulsa espacio para mover el elemento, las flechas para cambiar su posición y espacio para soltarlo.",
        },
      }}
      onDragEnd={({ active, over }) => {
        if (over && over.id !== active.id) onOrder(arrayMove([...items], place(active.id), place(over.id)))
      }}
    >
      <SortableContext items={items as Item[]} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  )
}

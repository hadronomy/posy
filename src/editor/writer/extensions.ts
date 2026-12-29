import { Extension, type Extensions } from "@tiptap/core"
import { Bold } from "@tiptap/extension-bold"
import { Document } from "@tiptap/extension-document"
import { Italic } from "@tiptap/extension-italic"
import { Link } from "@tiptap/extension-link"
import { BulletList, ListItem, ListKeymap, OrderedList } from "@tiptap/extension-list"
import { Paragraph } from "@tiptap/extension-paragraph"
import { Text } from "@tiptap/extension-text"
import { Placeholder, Selection, UndoRedo } from "@tiptap/extensions"
import type { Node } from "@tiptap/pm/model"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { Decoration, DecorationSet } from "@tiptap/pm/view"

import { emojiOf } from "@/page/emoji"
import { split } from "@/page/graphemes"
import { isLink, toLink } from "@/page/links"

function pictures(doc: Node) {
  const found: Decoration[] = []
  doc.descendants((node, position) => {
    if (!node.text) return
    let at = position
    for (const piece of split(node.text)) {
      const still = emojiOf(piece)?.still
      if (still)
        found.push(Decoration.inline(at, at + piece.length, { class: "pictured", style: `--still:url(${still})` }))
      at += piece.length
    }
  })
  return DecorationSet.create(doc, found)
}

/** Shows the picture of the page over each emoji. The character stays in the text below it. */
const EmojiPictures = Extension.create({
  name: "emojiPictures",
  addProseMirrorPlugins() {
    const key = new PluginKey<DecorationSet>("emojiPictures")
    return [
      new Plugin({
        key,
        state: {
          init: (_, { doc }) => pictures(doc),
          apply: (transaction, now) => (transaction.docChanged ? pictures(transaction.doc) : now),
        },
        props: { decorations: (state) => key.getState(state) },
      }),
    ]
  },
})

/** Enter with Shift makes a new line too, because each line of the text is a paragraph. */
const Lines = Paragraph.extend({
  addKeyboardShortcuts() {
    return { "Shift-Enter": () => this.editor.commands.keyboardShortcut("Enter") }
  },
})

/** Only what `markup.ts` can write. */
export const extensionsFor = (placeholder: string, links: boolean): Extensions => [
  Document.extend({ content: "(paragraph | bulletList | orderedList)+" }),
  Lines,
  Text,
  Bold,
  Italic,
  BulletList,
  OrderedList,
  ListItem.extend({ content: "paragraph" }),
  ListKeymap,
  UndoRedo,
  Selection,
  Placeholder.configure({ placeholder }),
  EmojiPictures,
  ...(links
    ? [
        Link.configure({
          openOnClick: false,
          defaultProtocol: "https",
          isAllowedUri: (url) => isLink(toLink(url)),
        }),
      ]
    : []),
]

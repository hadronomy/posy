# Notes for agents

## Where things are

- `src/page/` is the page of a visitor. `schema.ts` says what a page is, and everything else comes from its types.
  `templates.ts` has the colors, and `templates.css` has the layouts.
- `src/editor/` is the editor. `fields.ts` says which fields a block has, so a new field needs no new component.
- `src/page/markup.ts` reads and writes the formats of a long text: bold, italic, links and lists. The text stays a string
  with a few signs, so `src/editor/writer/` can offer only what that file can write.
- `src/server/` reads and writes the files, and signs people in. Nothing else uses the disk.
- `src/app/` has the routes only.

## Rules

- `bun` installs the packages, and `node` runs the program.
- The editor shows the same `PageView` as the visitor. Do not make a second one for the preview.
- A template is CSS and colors. If one template needs other HTML, put the difference in `PageView.tsx`.
- Each text that a person reads is Spanish. The words that a visitor reads are in `words.ts`, also in English.
- A picture in `art.ts` must be in the public domain in the European Union: its author died more than 70 years ago
  (80 in Spain, if the author died before December 7, 1987).
- Put each text of the page in `<Text>`, because that component gives an emoji its picture and its film.
  `emoji-films.json` lists the files of `public/emoji/` with the seconds of each film, and a test compares them.
- `motion.css` moves the paths of an icon by their order, so look at each icon again after an update of Hugeicons.
- A task over the editor is a `Tray`: a dialog in a wide window, and a sheet above the keyboard on a phone. Its content
  is in a portal, so it gets no style from the panel.
- `Ending.tsx` is the end of the page and its way back to the top. A new template needs an object in `Figure` and a way
  to leave in `flights`. A page without `ending` has the object of its template.
- `Pictures.tsx` has the four forms of a list with pictures, and `pictures.css` draws them for each template. A block
  without `look` has the form of its template. The form `window` needs a pointer, so a phone shows `prints` for it.
- `editor.css` also reaches the page in the preview. Do not give a class of the editor a name that the page uses.
- A flight is a copy in `#view`, not in `#stage`, because `#stage` is a container and holds a fixed element in it.
  The person can stop each flight with a scroll, a touch or a key.
- The writer loads after the editor. Do not import `writer/Writer.tsx` or Tiptap from another file.
- A hidden block must not reach the browser of a visitor.
- Do not load anything from another server.

## Before a commit

`bun run check`, `bun run test`, and then `bun run build && bun run e2e`. The browser tests start the built server with
its own provider, so build first. If `POSY_IMAGE` has the name of an image, they start that image and not the build.

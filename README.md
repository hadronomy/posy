# Posy

One page with your links, your work and your dates. You choose one of six painted templates, and you edit the page in
the browser. Posy runs on your own server, behind your own single sign-on.

This is a fork of [Posy](https://github.com/Himanshu-Sangshetti/posy). It keeps the idea of the painted page, and the code is new.

## What it does

- **Six templates**: Sky, Garden, Two inks, Market, Index and Bill. Each one has its own colors, fonts and paintings.
- **Eight kinds of blocks**: a featured image, a note, cards, links, projects, products, a programme and a gallery.
- **An editor in Spanish** at `/editar`. You touch a part of the page to change it, and a visitor sees the change when
  you publish.
- **A page in Spanish or in English** for the visitor.
- **No trackers and no other servers**: the fonts and the pictures come from your address.

## Run it

You need an OpenID Connect provider, such as [Pocket ID](https://pocket-id.org). Make a client there with PKCE and with
this callback address:

```text
https://links.example.com/api/auth/callback/oidc
```

Each person who can use this client can edit the page, so limit the client to the correct group.

```sh
docker run --read-only --tmpfs /tmp -p 3000:3000 -v posy:/data \
  -e PUBLIC_URL=https://links.example.com \
  -e AUTH_SECRET="$(openssl rand -hex 32)" \
  -e OIDC_ISSUER=https://id.example.com \
  -e OIDC_CLIENT_ID=posy \
  -e OIDC_CLIENT_SECRET=... \
  ghcr.io/hadronomy/posy
```

| Setting                                | Meaning                                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `PUBLIC_URL`                           | The address of the page                                                                           |
| `AUTH_SECRET`                          | Encrypts the cookie of the session. It has 32 characters or more. A new value signs everybody out |
| `OIDC_ISSUER`                          | The address of the provider                                                                       |
| `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` | The client of the provider                                                                        |
| `POSY_DATA_DIR`                        | The directory of the data. The image uses `/data`                                                 |

The page and its pictures are files in `/data`. A copy of this directory is a full backup.

- `pages/` has one JSON file for each publish, and the last one is the page. To go back to an older page, delete the
  files after it.
- `media/` has the pictures of the editors, in three widths. Posy removes the location and the camera data from them.

Only one server can use a data directory at a time.

## Check the image

GitHub builds and signs the image. To see who signed it:

```sh
cosign verify ghcr.io/hadronomy/posy \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity https://github.com/hadronomy/posy/.github/workflows/image.yml@refs/heads/main
```

## Change it

```sh
bun install
bun run dev      # needs the settings above in .env.local
bun run check    # types, rules and format
bun run test     # the unit tests
bun run build && bunx playwright install chromium webkit && bun run e2e
```

[AGENTS.md](AGENTS.md) says where each part of the code is.

## Licenses

The code has the [MIT license](LICENSE). The fonts have the licenses in
[`public/fonts/LICENSES.txt`](public/fonts/LICENSES.txt). The paintings are in the public domain, and
[`src/page/art.ts`](src/page/art.ts) names each work and its museum. The emoji are Microsoft Fluent Emoji, with the
license in [`public/emoji/LICENSES.txt`](public/emoji/LICENSES.txt). The icons are the free set of
[Hugeicons](https://hugeicons.com), with the MIT license.

# elazdi.com

Personal site of Ali El Azdi. Astro builds it to static files, and a Cloudflare Worker serves those files as static assets at https://elazdi.com. The site has no server code or secrets.

The words are in `src/data.ts`: the intro, projects and experience. `src/pages/index.astro` lays them out. The CV is `public/ali-el-azdi-cv.pdf`; to update it, copy the new file over it. Course notes and write-ups live at https://knowledge.elazdi.com.

## Markdown view

The robot button swaps the text of the page for its Markdown, in place: the scenes, the header and the footer stay where they are. The view is `data-view` on `<html>`, and `/#markdown` opens the page with it on.

`src/markdown.ts` writes the Markdown from `src/data.ts`, so both views always say the same thing. `src/components/source.astro` colors it at build time, and `src/pages/index.md.ts` serves the plain file at `/index.md`.

## Scenes

The header and the footer are drawings made of characters on a canvas. `src/lib/stage.ts` runs the grid, and each file in `src/scenes/` draws one scene. The footer dragon is a picture, `src/assets/dragon.webp`, that `src/scenes/dragon.ts` moves and gives an eye, and that `src/lib/illustrate.ts` turns into characters. An image model drew it, through the Codex CLI.

## The Rif

The header shows the real relief of the Rif: the two peaks above Chefchaouen, seen from the west. `scripts/skyline.py` renders it from public elevation tiles and writes `src/scenes/relief.ts`; `src/scenes/rif.ts` colors it. To change the viewpoint, the sun or the resolution, edit the constants at the top of the script and run:

```sh
uv run scripts/skyline.py preview.png
```

Elevation data: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), which include EU-DEM layers produced using Copernicus data and information funded by the European Union.

## Project previews

Each project in `src/data.ts` has a mark from `src/assets/icons/` and a 720x480 WebP from `src/assets/work/`, with a second one for the dark theme when `darkImage` is set. The picture shows in the margin on hover or focus when the window is at least 1200px wide.

## Develop

```sh
bun install
bun run dev
```

## Build

```sh
bun run build
```

This checks the types and writes the static site to `dist/`.

## Preview

```sh
bun run preview
```

This builds the site and serves `dist/` with `wrangler dev` at http://localhost:8787, with the same asset routing as production.

## Deploy

1. Log in with the Cloudflare account that owns the `elazdi.com` zone:

   ```sh
   bunx wrangler login
   ```

   Wrangler uses `CLOUDFLARE_API_TOKEN` before the login. If your shell exports a token for another account, unset it for these commands. `account_id` in `wrangler.jsonc` pins the right account, so a deploy with another login fails.

2. Build and deploy:

   ```sh
   bun run deploy
   ```

   `wrangler.jsonc` deploys the Worker `elazdi` and attaches the custom domains `elazdi.com` and `www.elazdi.com`. Cloudflare creates the DNS records and certificates on the first deploy.

3. Redirect `www` to the apex once. A Custom Domain matches one exact hostname, so the redirect is a zone rule, not Worker config. In the dashboard, open the `elazdi.com` zone, go to **Rules** > **Redirect Rules**, and create a rule from the **Redirect from WWW to root** template:

   - Request URL: `https://www.*`
   - Target URL: `https://${1}`
   - Status code: 301
   - Preserve query string: on

   Until the rule exists, `www.elazdi.com` serves the same site as the apex.

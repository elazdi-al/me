# elazdi.com

Personal site of Ali El Azdi. Next.js exports it as static files, and a Cloudflare Worker serves those files as static assets at https://elazdi.com. The site has no server code, API routes, or secrets.

Projects and experience are in `app/data.ts`. The page and its intro are in `components/home.tsx`. The CV is `public/ali-el-azdi-cv.pdf`; to update it, copy the new file over it. Course notes and write-ups live at https://knowledge.elazdi.com.

## Markdown view

The robot button opens the page as Markdown, at `#markdown`. `app/markdown.ts` writes it from `app/data.ts`, `components/source.tsx` colors it at build time, and `app/index.md/route.ts` serves the plain file at `/index.md`. The intro is written twice: there and in `components/home.tsx`.

## Scenes

The header and the footer are drawings made of characters on a canvas. `lib/stage.ts` runs the grid, and each file in `scenes/` draws one scene. The footer dragon is a picture, `public/dragon.webp`, that `scenes/dragon.ts` moves and gives eyes, and that `lib/illustrate.ts` turns into characters. An image model drew it, through the Codex CLI.

## The Rif

The header shows the real relief of the Rif: the two peaks above Chefchaouen, seen from the west. `scripts/skyline.py` renders it from public elevation tiles and writes `scenes/relief.ts`; `scenes/rif.ts` colors it. To change the viewpoint, the sun or the resolution, edit the constants at the top of the script and run:

```sh
uv run scripts/skyline.py preview.png
```

Elevation data: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), which include EU-DEM layers produced using Copernicus data and information funded by the European Union.

## Project previews

Each project in `app/data.ts` names a mark in `public/icons/` and a 720x480 WebP in `public/work/`, with a second one for the dark theme when `darkImage` is set. The picture shows in the margin on hover or focus when the window is at least 1200px wide.

## Develop

```sh
bun install
bun run dev
```

## Build

```sh
bun run build
```

The build writes the static site to `out/`.

## Preview

```sh
bun run preview
```

This builds the site and serves `out/` with `wrangler dev` at http://localhost:8787, with the same asset routing as production.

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

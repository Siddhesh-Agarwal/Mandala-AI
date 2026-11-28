# Mandala AI

A single TanStack Start application for generating and sharing Kolam, Rangoli,
and Mandala patterns with Cloudflare Workers AI. The UI, server functions, and
data layer all deploy together as one Cloudflare Worker.

## Tech stack

- [TanStack Start](https://tanstack.com/start), Router, and Query
- React 19, Tailwind CSS 4, shadcn/ui
- [Drizzle ORM](https://orm.drizzle.team/) on Cloudflare D1
- Cloudflare R2 for images and Workers AI (`@cf/black-forest-labs/flux-2-klein-9b`)
- Vite 8 and Wrangler 4
- pnpm 12 and [Biome](https://biomejs.dev/) for tooling

## Local development

```bash
pnpm install
pnpm run db:migrate:local
pnpm run dev
```

`pnpm run dev` uses local emulated D1 and R2, so the gallery and UI run without a
Cloudflare account. Vite serves on port 3000 (or the next free port).

Image generation calls Workers AI, which is remote even in local dev. To test
generation locally, authenticate once and enable remote bindings:

```bash
pnpm exec wrangler login
CLOUDFLARE_REMOTE_BINDINGS=true pnpm run dev
```

Without those, the app loads and browses the gallery but generation fails.

## Database

The schema lives in `src/server/db/schema.ts`. Migrations are committed in
`drizzle/`.

```bash
pnpm run db:generate       # generate a new migration from schema changes
pnpm run db:migrate:local  # apply migrations to local D1
pnpm run db:migrate:remote # apply migrations to production D1
```

## Images

Generated images are stored in the `mandala-ai` R2 bucket and served same-origin
at `/media/<key>` by `src/routes/media/$.ts`. Rows created before this migration
keep their absolute `*.r2.dev` URLs and still render.

## Bot protection

Pattern generation and deletion are protected by Cloudflare Turnstile. The
managed widget lives in `src/components/turnstile-widget.tsx`, and the server
functions verify every token with Siteverify before calling Workers AI or
deleting an image.

Local development reads the secret from `.dev.vars` (gitignored):

```dotenv
TURNSTILE_SECRET=<widget secret>
TURNSTILE_HOSTNAMES=mandala.siddhesh.cc,localhost,127.0.0.1
```

Production hostnames come from `vars.TURNSTILE_HOSTNAMES` in `wrangler.jsonc`.
Set the Worker secret before deploying; the `secrets.required` entry makes
Wrangler reject a deploy without it:

```bash
pnpm exec wrangler secret put TURNSTILE_SECRET
```

The production widget is registered for `mandala.siddhesh.cc`. If `localhost`
is not listed under Hostname Management, `/create` on `http://localhost:3000`
shows Turnstile error `110200`; add `localhost` and `127.0.0.1` there, or use
Cloudflare's test sitekeys for local work. The `workers.dev` hostname cannot
obtain a token; add it to both the widget and `TURNSTILE_HOSTNAMES` if that URL
is still used.

## Deploy

```bash
pnpm run db:migrate:remote
pnpm run deploy
```

The Worker is deployed at
`https://mandala-ai.siddhesh-agarwal.workers.dev` via the `workers_dev` route in
`wrangler.jsonc`.

The account's active zone is `siddhesh.cc` (not `siddhesh.ccc`). Production is
served at `mandala.siddhesh.cc`; if that route is not already configured, add
it:

```jsonc
"routes": [{ "pattern": "mandala.siddhesh.cc", "custom_domain": true }]
```

Then redeploy with `pnpm run deploy`. Turnstile is registered for this
hostname, so the `workers.dev` URL cannot obtain a token.

`pnpm run cf-typegen` (also run by `postinstall`) regenerates
`worker-configuration.d.ts` from `wrangler.jsonc`.

## Linting and formatting

Biome handles linting, formatting, and import organization.

```bash
pnpm run lint      # check the project
pnpm run lint:fix  # apply safe fixes
pnpm run format    # format only
```

Configuration lives in `biome.json`. Generated files, docs, and the hand-authored
Tailwind stylesheet are excluded.

## Project layout

```
src/
  routes/          file-based pages plus the /media route
  components/      UI and shadcn primitives
  server/          *.server.ts data/AI/R2 helpers and *.functions.ts server functions
  lib/             schemas, utilities, R2 key helper
  types/           shared client types
drizzle/           committed D1 migrations
```

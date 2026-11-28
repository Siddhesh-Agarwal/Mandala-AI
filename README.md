# Mandala AI

A single TanStack Start application for generating and sharing Kolam, Rangoli,
and Mandala patterns with Cloudflare Workers AI. The UI, server functions, and
data layer all deploy together as one Cloudflare Worker.

## Tech stack

- [TanStack Start](https://tanstack.com/start), Router, and Query
- React 19, Tailwind CSS 4, shadcn/ui
- [Drizzle ORM](https://orm.drizzle.team/) on Cloudflare D1
- Cloudflare R2 for images and Workers AI (`@cf/black-forest-labs/flux-1-schnell`)
- Vite 8 and Wrangler 4

## Local development

```bash
npm install
npm run db:migrate:local
npm run dev
```

`npm run dev` uses local emulated D1 and R2, so the gallery and UI run without a
Cloudflare account. Vite serves on port 3000 (or the next free port).

Image generation calls Workers AI, which is remote even in local dev. To test
generation locally, authenticate once and enable remote bindings:

```bash
npx wrangler login
CLOUDFLARE_REMOTE_BINDINGS=true npm run dev
```

Without those, the app loads and browses the gallery but generation fails.

## Database

The schema lives in `src/server/db/schema.ts`. Migrations are committed in
`drizzle/`.

```bash
npm run db:generate       # generate a new migration from schema changes
npm run db:migrate:local  # apply migrations to local D1
npm run db:migrate:remote # apply migrations to production D1
```

## Images

Generated images are stored in the `mandala-ai` R2 bucket and served same-origin
at `/media/<key>` by `src/routes/media/$.ts`. Rows created before this migration
keep their absolute `*.r2.dev` URLs and still render.

## Deploy

```bash
npm run db:migrate:remote
npm run deploy
```

The Worker is deployed at
`https://mandala-ai.siddhesh-agarwal.workers.dev` via the `workers_dev` route in
`wrangler.jsonc`.

The account's active zone is `siddhesh.cc` (not `siddhesh.ccc`). To serve the
app at a custom domain, add a route for `mandala.siddhesh.cc` once that
hostname is confirmed:

```jsonc
"routes": [{ "pattern": "mandala.siddhesh.cc", "custom_domain": true }]
```

Then redeploy with `npm run deploy`.

`npm run cf-typegen` (also run by `postinstall`) regenerates
`worker-configuration.d.ts` from `wrangler.jsonc`.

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

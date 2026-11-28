# Mandala AI TanStack Start Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the split Vite/React-Router frontend and Hono backend with one TanStack Start app on Cloudflare Workers, using typed server functions and a D1/R2/AI data layer.

**Architecture:** File-based TanStack Router pages under `src/routes`, React Query at the router level with SSR dehydration, `createServerFn` handlers in `src/server/*.functions.ts` backed by `.server.ts` modules that use `cloudflare:workers` bindings. Images are stored in R2 and served same-origin through `/media/<key>`.

**Tech Stack:** TanStack Start 1.169, TanStack Router 1.170, React 19, TanStack Query 5.108, React Hook Form + Zod 4, Tailwind 4 + shadcn, Drizzle ORM on D1, Cloudflare R2, Cloudflare Workers AI, Vite 8, TypeScript 5.9, Wrangler 4.

**Spec:** `docs/superpowers/specs/2026-11-28-tanstack-start-migration-design.md`

## Global Constraints

- Runtime is Cloudflare Workers with `nodejs_compat`; D1/R2/AI bindings are required.
- Local dev uses local emulated D1/R2; Workers AI is remote and needs `wrangler login`.
- New image rows store `/media/<key>`; legacy rows keep absolute `pub-*.r2.dev` URLs.
- D1 database id is `e5463bbb-a807-4e8c-b639-4c849dd9a306`; R2 bucket and database name are `mandala-ai`; AI binding is `AI`.
- Production custom domain is `mandala.siddhesh.ccc`; fall back to `mandala-ai.<account>.workers.dev` if the zone rejects it.
- Package manager is npm. Do not add a second workspace or a lockfile under a subdirectory.
- TypeScript must stay `<6.1.0` (typescript-eslint constraint); use 5.9.3.
- `verbatimModuleSyntax` must stay disabled (TanStack Start server bundles leak into client otherwise).
- No test framework exists; verification uses `node` assertion scripts, `vite build`, `tsc --noEmit`, `curl`, and Wrangler commands.
- `worker-configuration.d.ts` and `src/routeTree.gen.ts` are generated. Commit `routeTree.gen.ts`; gitignore `worker-configuration.d.ts`.

## Review Focus

- **Image bytes and content type:** `/media/<key>` must return the exact uploaded bytes with an image content type and no `Content-Encoding` header, or generated images render broken.
- **Legacy URL deletion:** deleting a row whose URL is `https://pub-*.r2.dev/<key>` must delete the R2 object, not just the row.
- **Empty/local gallery:** without the baseline migration the gallery shows an error; with it, an empty gallery shows "No patterns found".
- **SSR and QueryClient isolation:** the QueryClient must be created per `getRouter()` call, never at module scope, or server requests can share cache state.
- **Custom-domain deploy:** `mandala.siddhesh.ccc` requires an active zone; a failed deploy must fall back to `workers.dev` rather than leaving the app undeployed.

---

### Task 1: Scaffold the root app and render the home page

**Files:**
- Create: `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `wrangler.jsonc`, `drizzle.config.ts`, `components.json`, `eslint.config.js`, `.gitignore`
- Move: `frontend/src/components/` → `src/components/`; `frontend/src/lib/` → `src/lib/`; `frontend/src/types/` → `src/types/`; `frontend/src/index.css` → `src/styles.css`; `frontend/src/pages/NotFound.tsx` → `src/components/NotFound.tsx`; `frontend/public/` → `public/`
- Create: `src/router.tsx`, `src/routes/__root.tsx`, `src/routes/index.tsx`
- Modify: `src/components/Hero.tsx`, `src/components/NotFound.tsx`

**Interfaces:**
- Consumes: existing `Hero`, `Features`, `Footer`, shadcn components, `lib/utils.ts`.
- Produces: `getRouter(): ReturnType<typeof createRouter>` with `context: { queryClient }`; root route with `TooltipProvider`, `Toaster`, `Footer`, `notFoundComponent`; `/` route rendering `HomePage`.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "mandala-ai",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "sideEffects": false,
  "scripts": {
    "dev": "vite dev",
    "build": "vite build && tsc --noEmit",
    "preview": "vite preview",
    "deploy": "npm run build && wrangler deploy",
    "cf-typegen": "wrangler types",
    "postinstall": "WRANGLER_LOG=warn npm run --silent cf-typegen",
    "db:generate": "drizzle-kit generate",
    "db:migrate:local": "wrangler d1 migrations apply mandala-ai --local",
    "db:migrate:remote": "wrangler d1 migrations apply mandala-ai --remote",
    "lint": "eslint ."
  },
  "dependencies": {
    "@hookform/resolvers": "^5.2.1",
    "@radix-ui/react-checkbox": "^1.3.3",
    "@radix-ui/react-dropdown-menu": "^2.1.16",
    "@radix-ui/react-label": "^2.1.7",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-slot": "^1.2.3",
    "@radix-ui/react-tooltip": "^1.2.8",
    "@tanstack/react-query": "^5.108.4",
    "@tanstack/react-router": "^1.170.46",
    "@tanstack/react-router-ssr-query": "^1.167.3",
    "@tanstack/react-start": "^1.169.7",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "drizzle-orm": "^0.44.5",
    "lucide-react": "^0.542.0",
    "moment": "^2.30.1",
    "next-themes": "^0.4.6",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "react-hook-form": "^7.62.0",
    "sonner": "^2.0.7",
    "tailwind-merge": "^3.3.1",
    "tailwindcss": "^4.3.5",
    "zod": "^4.1.5"
  },
  "devDependencies": {
    "@cloudflare/vite-plugin": "^1.70.2",
    "@eslint/js": "^9.33.0",
    "@tailwindcss/vite": "^4.3.5",
    "@tanstack/eslint-plugin-query": "^5.108.4",
    "@types/node": "^24.3.1",
    "@types/react": "^19.1.10",
    "@types/react-dom": "^19.1.7",
    "@vitejs/plugin-react": "^6.3.0",
    "drizzle-kit": "^0.31.4",
    "eslint": "^9.33.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.4.20",
    "globals": "^16.3.0",
    "tw-animate-css": "^1.3.7",
    "typescript": "~5.9.3",
    "typescript-eslint": "^8.74.0",
    "vite": "^8.4.0",
    "wrangler": "^4.169.0"
  }
}
```

- [ ] **Step 2: Create `vite.config.ts`**

```ts
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  server: { port: 3000 },
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  plugins: [
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart(),
    viteReact(),
  ],
});
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": false,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] },
    "types": ["vite/client"]
  },
  "include": ["src", "vite.config.ts", "drizzle.config.ts", "worker-configuration.d.ts"]
}
```

- [ ] **Step 4: Create `wrangler.jsonc`**

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "mandala-ai",
  "main": "@tanstack/react-start/server-entry",
  "compatibility_date": "2025-11-28",
  "compatibility_flags": ["nodejs_compat"],
  "workers_dev": true,
  // Optional, once confirmed: "routes": [{ "pattern": "mandala.siddhesh.cc", "custom_domain": true }]
  "r2_buckets": [{ "binding": "R2", "bucket_name": "mandala-ai" }],
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "mandala-ai",
      "database_id": "e5463bbb-a807-4e8c-b639-4c849dd9a306",
      "migrations_dir": "drizzle"
    }
  ],
  "ai": { "binding": "AI" },
  "observability": { "enabled": true, "head_sampling_rate": 1 }
}
```

- [ ] **Step 5: Create `drizzle.config.ts`, `components.json`, `eslint.config.js`, `.gitignore`**

`drizzle.config.ts`:

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  driver: "d1-http",
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    databaseId: process.env.CLOUDFLARE_DATABASE_ID!,
    token: process.env.CLOUDFLARE_D1_TOKEN!,
  },
});
```

`components.json`: copy `frontend/components.json` and change `tailwind.css` to `src/styles.css`.

`eslint.config.js`:

```js
import js from "@eslint/js";
import { globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config([
  globalIgnores(["dist", ".wrangler", "worker-configuration.d.ts"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs["recommended-latest"],
      reactRefresh.configs.vite,
    ],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
  },
  {
    files: ["src/routes/**/*.{ts,tsx}", "src/server/**/*.ts"],
    rules: { "react-refresh/only-export-components": "off" },
  },
]);
```

`.gitignore`:

```
node_modules
dist
.wrangler
.output
.env
.env.*
!.env.example
worker-configuration.d.ts
.DS_Store
*.local
```

- [ ] **Step 6: Move the frontend pieces and swap the two links needed for the home route**

```bash
git mv frontend/src/components src/components
git mv frontend/src/lib src/lib
git mv frontend/src/types src/types
git mv frontend/src/index.css src/styles.css
git mv frontend/public public
git mv frontend/src/pages/NotFound.tsx src/components/NotFound.tsx
```

In `src/components/Hero.tsx` and `src/components/NotFound.tsx`, replace the
`react-router-dom` import with `@tanstack/react-router`. Keep the `to=` props.

- [ ] **Step 7: Create `src/router.tsx`**

```tsx
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { staleTime: 10000, retry: 1 },
      mutations: { retry: false },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
    scrollRestoration: true,
  });

  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
```

- [ ] **Step 8: Create `src/routes/__root.tsx`**

Render the document shell, stylesheet, providers, `<Outlet />`, `Footer`, and
`notFoundComponent: () => <NotFound />`. Use the existing `Mandala.AI` title and
`/vite.svg` favicon. Import the stylesheet as `import appCss from "@/styles.css?url";`
and add `<link rel="stylesheet" href={appCss} />` in `head().links`.

```tsx
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: "Mandala.AI" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/vite.svg" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
});
```

`RootComponent` reads `Route.useRouteContext()`, wraps children in
`<QueryClientProvider client={queryClient}>`, then `<TooltipProvider>` with
`<Toaster richColors />`, `<Outlet />`, and `<Footer />`. `RootDocument` renders
`<html lang="en">`, `<HeadContent />`, and `<Scripts />`.

- [ ] **Step 9: Create `src/routes/index.tsx`**

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { Features } from "@/components/Features";
import { Hero } from "@/components/Hero";

export const Route = createFileRoute("/")({ component: HomePage });

function HomePage() {
  return (
    <main className="min-h-screen font-inter">
      <Hero />
      <Features />
    </main>
  );
}
```

- [ ] **Step 10: Install and build**

Run: `npm install`
Run: `npm run build`
Expected: install succeeds, `vite build` generates `src/routeTree.gen.ts`, `tsc --noEmit` exits 0.

- [ ] **Step 11: Smoke the home page**

Run `npm run dev` in the background, then:

```bash
for i in {1..40}; do curl -sf http://localhost:3000/ >/tmp/mandala-home.html && break; sleep 1; done
grep -q "MandalaAI" /tmp/mandala-home.html && echo HOME_OK
```

Expected: `HOME_OK`.

- [ ] **Step 12: Commit**

```bash
git add package.json package-lock.json vite.config.ts tsconfig.json wrangler.jsonc drizzle.config.ts components.json eslint.config.js .gitignore public src
git commit -m "feat: scaffold single TanStack Start app with home route"
```

---

### Task 2: Port the server data layer, baseline migration, and media route

**Files:**
- Move: `backend/src/db/schema.ts` → `src/server/db/schema.ts`
- Create: `src/lib/r2-key.ts`, `src/lib/schemas.ts`, `src/server/db.server.ts`, `src/server/storage.server.ts`, `src/server/ai.server.ts`, `src/server/images.functions.ts`, `src/routes/media/$.ts`, `scripts/check-r2-key.ts`
- Create (generated): `drizzle/0000_*.sql` and `drizzle/meta/*`

**Interfaces:**
- Consumes: `imageTable` from `src/server/db/schema.ts`; `env.DB`, `env.R2`, `env.AI`.
- Produces:
  - `r2KeyFromUrl(url: string): string`
  - `generateSchema`, `filterSchema`, `deleteSchema` from `src/lib/schemas.ts`
  - `listImages({ data: FilterInput }): Promise<Image[]>`
  - `generateImages({ data: GenerateInput }): Promise<Image[]>`
  - `deleteImage({ data: { id: string } }): Promise<Image>`
  - `GET /media/$` server route

- [ ] **Step 1: Write the failing key-extraction check**

Create `src/lib/r2-key.ts` and `scripts/check-r2-key.ts`. The check must assert
both URL shapes:

```ts
import assert from "node:assert/strict";
import { r2KeyFromUrl } from "../src/lib/r2-key.ts";

assert.equal(r2KeyFromUrl("https://pub-c85aef26888243298d5f48ab9e3a8d8b.r2.dev/legacy-key"), "legacy-key");
assert.equal(r2KeyFromUrl("/media/new-key"), "new-key");
console.log("R2_KEY_OK");
```

Run: `node scripts/check-r2-key.ts`
Expected: FAIL because `src/lib/r2-key.ts` does not exist yet.

- [ ] **Step 2: Implement `r2KeyFromUrl`**

```ts
export function r2KeyFromUrl(url: string): string {
  const pathname = url.startsWith("http://") || url.startsWith("https://")
    ? new URL(url).pathname
    : url;
  return pathname.split("/").filter(Boolean).pop() ?? "";
}
```

Run: `node scripts/check-r2-key.ts`
Expected: `R2_KEY_OK`.

- [ ] **Step 3: Create shared schemas in `src/lib/schemas.ts`**

```ts
import { z } from "zod";

export const patternSchema = z.enum(["kolam", "rangoli", "mandala"]);

export const generateSchema = z.object({
  pattern: patternSchema,
  festiveMode: z.enum(["yes", "no"]),
});

export const filterSchema = z.object({
  pattern: z.enum(["kolam", "rangoli", "mandala", "all"]),
  festiveModeOnly: z.enum(["yes", "no"]),
});

export const deleteSchema = z.object({ id: z.string() });

export type GenerateInput = z.infer<typeof generateSchema>;
export type FilterInput = z.infer<typeof filterSchema>;
export type Pattern = z.infer<typeof patternSchema>;
```

- [ ] **Step 4: Move the Drizzle schema**

```bash
mkdir -p src/server/db
git mv backend/src/db/schema.ts src/server/db/schema.ts
```

Keep the table definition unchanged (`image_table`, text `id` with
`crypto.randomUUID()` default, `url`, `pattern`, integer-boolean
`festive_mode`, text `created_at` defaulting to `CURRENT_TIMESTAMP`).

- [ ] **Step 5: Create `src/server/db.server.ts`**

```ts
import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { env } from "cloudflare:workers";
import { imageTable } from "./db/schema";
import type { FilterInput } from "@/lib/schemas";
import type { Image } from "@/types";

export function getDb() {
  return drizzle(env.DB);
}

export async function listImageRows(filter: FilterInput): Promise<Image[]> {
  const conditions = [];
  if (filter.pattern !== "all") conditions.push(eq(imageTable.pattern, filter.pattern));
  if (filter.festiveModeOnly === "yes") conditions.push(eq(imageTable.festiveMode, true));
  const rows = await getDb()
    .select()
    .from(imageTable)
    .where(and(...conditions))
    .orderBy(desc(imageTable.createdAt));
  return rows as Image[];
}

export async function insertImageRows(
  rows: { url: string; pattern: string; festiveMode: boolean }[],
): Promise<Image[]> {
  if (rows.length === 0) return [];
  return (await getDb().insert(imageTable).values(rows).returning()) as Image[];
}

export async function deleteImageRow(id: string): Promise<Image | null> {
  const rows = await getDb()
    .delete(imageTable)
    .where(eq(imageTable.id, id))
    .limit(1)
    .returning();
  return (rows[0] as Image | undefined) ?? null;
}
```

- [ ] **Step 6: Create `src/server/storage.server.ts` and `src/server/ai.server.ts`**

`storage.server.ts`:

```ts
import { atob } from "node:buffer";
import { env } from "cloudflare:workers";
import { r2KeyFromUrl } from "@/lib/r2-key";

export async function putImage(base64: string): Promise<string> {
  if (!base64) return "";
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const key = crypto.randomUUID();
  await env.R2.put(key, bytes, {
    httpMetadata: { contentType: "image/jpeg", contentDisposition: "inline" },
  });
  return `/media/${key}`;
}

export async function deleteImageObject(url: string): Promise<void> {
  const key = r2KeyFromUrl(url);
  if (key) await env.R2.delete(key);
}
```

`ai.server.ts`: port `getPrompt` and `generateImage` from
`backend/src/utils.ts`, replacing `getDataURL` with `putImage`. Keep the Flux
prompts. The current model schema accepts only `prompt` (and optional `steps`);
passing `negative_prompt` or `seed` returns a 5006 "Additional or unevaluated
properties" error, so omit them. `generateImage` takes
`(pattern: Pattern, festiveMode: boolean, numImages = 2)` and returns
`Promise<string[]>` of `/media/*` paths.

Note: do not set `contentEncoding: "base64"` on the R2 object; the bytes are
already decoded.

- [ ] **Step 7: Create `src/server/images.functions.ts`**

```ts
import { createServerFn } from "@tanstack/react-start";
import { deleteSchema, filterSchema, generateSchema } from "@/lib/schemas";
import { generateImage } from "./ai.server";
import { deleteImageRow, insertImageRows, listImageRows } from "./db.server";
import { deleteImageObject } from "./storage.server";

export const listImages = createServerFn({ method: "GET" })
  .validator(filterSchema)
  .handler(({ data }) => listImageRows(data));

export const generateImages = createServerFn({ method: "POST" })
  .validator(generateSchema)
  .handler(async ({ data }) => {
    const urls = await generateImage(data.pattern, data.festiveMode === "yes");
    return insertImageRows(
      urls.map((url) => ({ url, pattern: data.pattern, festiveMode: data.festiveMode === "yes" })),
    );
  });

export const deleteImage = createServerFn({ method: "POST" })
  .validator(deleteSchema)
  .handler(async ({ data }) => {
    const row = await deleteImageRow(data.id);
    if (!row) throw new Error("Image not found");
    await deleteImageObject(row.url);
    return row;
  });
```

- [ ] **Step 8: Create the media route `src/routes/media/$.ts`**

```ts
import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";

const KEY = /^(?!.*\.\.)[A-Za-z0-9._-]+$/;

export const Route = createFileRoute("/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = params._splat ?? "";
        if (!KEY.test(key)) return new Response("Not found", { status: 404 });
        const object = await env.R2.get(key);
        if (!object) return new Response("Not found", { status: 404 });
        return new Response(object.body, {
          headers: {
            "Content-Type": object.httpMetadata?.contentType ?? "image/jpeg",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
```

- [ ] **Step 9: Generate the baseline migration and make it idempotent**

Run: `npm run db:generate`
Expected: `drizzle/0000_*.sql` plus `drizzle/meta/` are created.

Edit the generated SQL statement to use `CREATE TABLE IF NOT EXISTS \`image_table\``
so applying it to the existing production database is a no-op. Keep the
generated column definitions.

- [ ] **Step 10: Apply the migration locally and verify the table**

Run: `npm run db:migrate:local`
Run: `npx wrangler d1 execute mandala-ai --local --command "SELECT name FROM sqlite_master WHERE type='table' AND name='image_table'"`
Expected: one row named `image_table`.

- [ ] **Step 11: Build and verify the media route**

Run: `npm run build`
Expected: exit 0.

Start `npm run dev` in the background, then:

```bash
printf '\x89PNG\r\n\x1a\n' > /tmp/px.png
npx wrangler r2 object put mandala-ai/media-test.png --file=/tmp/px.png --local
for i in {1..40}; do curl -sf http://localhost:3000/ >/dev/null && break; sleep 1; done
curl -sf http://localhost:3000/media/media-test.png -o /tmp/px-out.png
cmp /tmp/px.png /tmp/px-out.png && echo MEDIA_BYTES_OK
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/media/does-not-exist
```

Expected: `MEDIA_BYTES_OK`; the unknown key prints `404`; response has
`Content-Type: image/png` (from `wrangler r2 object put`'s inferred metadata).

- [ ] **Step 12: Commit**

```bash
git add src/server src/lib src/routes/media drizzle scripts/check-r2-key.ts
git commit -m "feat: port data layer to server functions with D1 migration and media route"
```

---

### Task 3: Migrate create and gallery routes onto the server functions

**Files:**
- Create: `src/routes/create.tsx`, `src/routes/gallery.tsx` (from `frontend/src/pages/`)
- Modify: `src/types/index.ts`, `src/components/ImageCard.tsx`, `src/components/Footer.tsx`, `src/routes/gallery.tsx`, `src/routes/create.tsx`
- Delete: `src/lib/const.ts`

**Interfaces:**
- Consumes: `listImages`, `generateImages`, `deleteImage` from `src/server/images.functions.ts`; `formSchema`/`galleryFormSchema` from `src/types`.
- Produces: `/create` and `/gallery` routes with the existing UI and behavior.

- [ ] **Step 1: Move the pages into file routes**

```bash
git mv frontend/src/pages/Create.tsx src/routes/create.tsx
git mv frontend/src/pages/Gallery.tsx src/routes/gallery.tsx
```

In each file, import `createFileRoute` and export:

```tsx
export const Route = createFileRoute("/create")({ component: CreatePage });
```

Use `createFileRoute("/gallery")({ loader, component: GalleryPage })` for the
gallery (loader below). Rename the existing default-export component to a named
function used by `component`.

- [ ] **Step 2: Rewire `src/types/index.ts` to the shared schemas**

```ts
import { z } from "zod";
import { filterSchema, generateSchema } from "@/lib/schemas";

export const formSchema = generateSchema;
export type FormValues = z.infer<typeof formSchema>;

export const galleryFormSchema = filterSchema;
export type GalleryFormValues = z.infer<typeof galleryFormSchema>;

export type Image = {
  id: string;
  url: string;
  pattern: "kolam" | "rangoli" | "mandala";
  festiveMode: boolean;
  createdAt: string;
};
```

- [ ] **Step 3: Replace the Create page mutation**

```tsx
import { generateImages } from "@/server/images.functions";

async function generateImage(values: FormValues): Promise<Image[]> {
  return generateImages({ data: values });
}
```

Keep the mutation's `onSuccess`/`onError` behavior.

- [ ] **Step 4: Replace the Gallery fetch and add an SSR loader**

```tsx
import { listImages } from "@/server/images.functions";

export const Route = createFileRoute("/gallery")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: ["images", "all", "no"],
      queryFn: () => listImages({ data: { pattern: "all", festiveModeOnly: "no" } }),
    }),
  errorComponent: ({ error }) => <GalleryError error={error} />,
  component: GalleryPage,
});
```

Add a `GalleryError` component that renders the existing "Failed to load images"
card. Keep Query retries bounded (`retry: 1` in `router.tsx`); `retry: true`
retries forever in TanStack Query v5, so a persistent D1 error would leave the
SSR loader — and the Worker request — hanging instead of settling.

In `fetchImages`, replace the `fetch` with
`listImages({ data: values })`. Keep the `useQuery` key shape
`["images", pattern, festiveModeOnly]` so the loader-populated cache is reused.

- [ ] **Step 5: Replace the ImageCard delete mutation**

```tsx
import { deleteImage } from "@/server/images.functions";

const { mutate: deleteImageMutation, isPending } = useMutation({
  mutationFn: () => deleteImage({ data: { id: image.id } }),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["images"] });
    toast.success("Image deleted successfully");
  },
  onError: () => toast.error("Failed to delete image. Please try again."),
});
```

Update the button's `onClick` to `deleteImageMutation()`.

- [ ] **Step 6: Swap remaining links and delete the base URL**

- `src/components/Footer.tsx`: replace `<a href="/create">` / `<a href="/gallery">`
  with `Link` from `@tanstack/react-router`.
- `src/routes/create.tsx`: replace the `react-router-dom` `Link` import.
- Delete `src/lib/const.ts`.
- Confirm `rg "react-router-dom|BASE_URL" src` returns nothing.

- [ ] **Step 7: Build and smoke the routes**

Run: `npm run build`
Expected: exit 0.

Run `npm run dev` in the background, then:

```bash
for i in {1..40}; do curl -sf http://localhost:3000/ >/dev/null && break; sleep 1; done
curl -sf http://localhost:3000/create | grep -q "Create Pattern" && echo CREATE_OK
curl -sf http://localhost:3000/gallery | grep -q "Pattern Gallery" && echo GALLERY_OK
curl -sf http://localhost:3000/gallery | grep -q "No patterns found" && echo EMPTY_GALLERY_OK
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/does-not-exist
```

Expected: `CREATE_OK`, `GALLERY_OK`, `EMPTY_GALLERY_OK`, and `404`. The empty
gallery check proves the loader ran the server function against local D1.

- [ ] **Step 8: Commit**

```bash
git add src/routes src/types src/components/Footer.tsx src/components/ImageCard.tsx
git rm src/lib/const.ts
git commit -m "feat: wire create and gallery routes to typed server functions"
```

---

### Task 4: Retire the old projects and update documentation

**Files:**
- Delete: `frontend/`, `backend/` (all remaining files)
- Modify: `README.md`
- Modify: `.gitignore` if gaps appear

**Interfaces:**
- Consumes: the working single app from Tasks 1–3.
- Produces: a repository containing only the TanStack Start app and docs.

- [ ] **Step 1: Delete the old trees**

```bash
git rm -r frontend backend
```

Confirm no imports or config still reference them: `rg "backend/|frontend/" -g '!docs/**' -g '!*.md'`.
Expected: no matches.

- [ ] **Step 2: Rewrite `README.md`**

Cover: what the app is, single-app architecture, tech stack (TanStack Start,
Router, Query, Drizzle/D1, R2, Workers AI), local setup
(`npm install`, `npm run db:migrate:local`, `npm run dev`), `wrangler login`
for AI generation, deploy (`npm run db:migrate:remote`, `npm run deploy`), and
the deployed URL `https://mandala-ai.siddhesh-agarwal.workers.dev` (and the
pending `mandala.siddhesh.cc` custom domain). Remove the old split-service URLs.

- [ ] **Step 3: Verify the clean build**

Run: `npm run build`
Run: `npx wrangler deploy --dry-run`
Expected: both exit 0; the dry run reports the generated config under `dist`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove legacy frontend and backend projects, update README"
```

---

### Task 5: Deploy and verify end-to-end on production

**Files:**
- Modify: `wrangler.jsonc` only if the custom domain is rejected
- Modify: `README.md` only if the deployed URL differs

**Interfaces:**
- Consumes: the built Worker from Task 4.
- Produces: a deployed app at `https://mandala-ai.siddhesh-agarwal.workers.dev`
  (the `mandala.siddhesh.ccc` custom domain was rejected because the account's
  only zone is `siddhesh.cc`), with a verified generate → render → delete cycle.

- [ ] **Step 1: Check Wrangler authentication**

Run: `npx wrangler whoami`
Expected: the project's Cloudflare account. If not logged in, stop and ask the
human to run `npx wrangler login`.

- [ ] **Step 2: Apply the baseline migration remotely**

Run: `npm run db:migrate:remote`
Expected: the migration is recorded; `CREATE TABLE IF NOT EXISTS` makes it a
no-op on the existing database.

- [ ] **Step 3: Deploy**

Run: `npm run deploy`
Expected: success. If the custom domain is rejected because the zone is not in
the account, remove the `routes` entry, set `"workers_dev": true`, redeploy,
and record the resulting `mandala-ai.<account>.workers.dev` URL in the README.
The actual account zone is `siddhesh.cc`; a `mandala.siddhesh.cc` custom domain
can be attached once the hostname is confirmed.

- [ ] **Step 4: Verify the deployed pages**

```bash
BASE="https://mandala-ai.siddhesh-agarwal.workers.dev"
curl -sf "$BASE/" | grep -q "MandalaAI" && echo PROD_HOME_OK
curl -sf "$BASE/gallery" | grep -q "Pattern Gallery" && echo PROD_GALLERY_OK
```

Expected: both OK (use the fallback base URL if Step 3 fell back).

- [ ] **Step 5: Verify generate → render → delete live**

In the deployed UI, create a Kolam pattern. Confirm:

- two new cards render images served from `/media/<uuid>` (not `r2.dev`);
- the images load (HTTP 200, image content type);
- deleting both cards removes them from the gallery.

Then confirm cleanup:

```bash
npx wrangler d1 execute mandala-ai --remote --command "SELECT count(*) AS n FROM image_table WHERE url LIKE '/media/%'"
```

Expected: `n` returns to the pre-test count (the two test rows are gone).
For the two generated keys, `npx wrangler r2 object get mandala-ai/<key>` must
fail with "object not found".

- [ ] **Step 6: Commit any deployment adjustments**

```bash
git add -A
git commit -m "chore: record deployment URL and config"
```

---

## Self-Review

- **Spec coverage:** root app/scaffold (Task 1), routing and providers (Tasks 1
  and 3), server functions and shared schemas (Task 2), D1 baseline migration
  (Task 2), `/media` route and R2 URL change (Task 2), client rewiring (Task 3),
  deletion of old projects and docs (Task 4), custom domain plus live
  verification (Task 5).
- **Type consistency:** `Image` is the shared boundary type; server helpers cast
  Drizzle rows to it. `FilterInput`/`GenerateInput` feed the validators and the
  Query keys. `r2KeyFromUrl` is defined once and used by storage and the check.
- **Review Focus tests:** media bytes (Task 2 Step 11), legacy key extraction
  (Task 2 Steps 1–2), empty gallery plus migration (Task 2 Step 10, Task 3 Step
  7), per-request QueryClient (Task 1 Step 7; `getRouter` creates it), custom
  domain fallback (Task 5 Step 3).
- **Proportion:** component bodies are not transcribed; only interfaces, config
  values, and the non-obvious server/route code are specified.

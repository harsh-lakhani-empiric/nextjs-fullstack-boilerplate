# nextjs-fullstack-boilerplate

Fullstack Next.js starter — App Router, TypeScript, Turbopack. Same foundation as Repo A
(`nextjs-frontend-boilerplate`), plus Next.js's own server capabilities (Route Handlers + Server
Actions) used as the backend — **not** a separate bundled Node/Express process. Can still call out
to external services too (the `api-client.ts` / proxy pattern from Repo A ships here as well).

This is one piece of a 3-part boilerplate system:

1. **Starter Repo A** (`nextjs-frontend-boilerplate`) — frontend-only baseline, zero backend
   assumptions.
2. **This repo (Starter Repo B)** — everything Repo A has, plus a DAL, an example Route Handler,
   an example Server Action, and a DB adapter slot. No UI components, no forms setup, no optional
   modules pre-installed.
3. **Component & Module Registry + Docs** (`nextjs/registry`, `nextjs/docs`) — every UI
   primitive, form setup, and optional infra module (auth, db, i18n, storage, email, analytics,
   monitoring, payments, redis) lives there, pulled à la carte via
   `pnpm dlx shadcn@latest add @boilerplate/<item>` against a custom `registry.json`. See the
   [documentation](https://nextjs-docusauras-six.vercel.app/docs/getting-started/install-steps)
   for exact installation steps.

`components/ui/` in this repo starts empty on purpose — it's the landing spot for registry
pulls, not a place to hand-write primitives.

## Setup

```bash
pnpm install
cp .env.example .env.local   # fill in real values
pnpm dev
```

Node 24.19.0 is pinned in `.nvmrc`; `package.json` accepts supported Node 24 releases from 24.15.0
onward. Package manager is pnpm (documented/tested default — npm works too via the registry CLI's
auto-detect, just isn't the verified path here).

## Scripts

| Script | Purpose |
|---|---|
| `pnpm dev` | Start dev server (Turbopack) |
| `pnpm build` | Production build |
| `pnpm start` | Serve production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Generate Next.js route types, then run `tsc --noEmit` |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | E2E tests (Playwright) |

`pnpm typecheck` is safe on a fresh clone: it generates the gitignored Next.js route helpers in
`.next/types/` before TypeScript checks the project.

## Environment variables

Validated at runtime via `src/lib/env.ts` (Zod) — the app fails loud at boot if a required var
is missing or malformed. See `.env.example` for the full list; `NEXT_PUBLIC_*` vars are exposed
to the browser, everything else is server-only.

## Folder structure

```
src/
  app/               # routes
  components/ui/     # empty — registry pulls land here
  components/shared/ # hand-written, app-specific components
  lib/
    dal/             # server-only Data Access Layer — auth/ownership check -> data fetch
    db/              # empty — pull @boilerplate/drizzle to fill this in
    actions/         # Server Actions
    api-client.ts, utils.ts, env.ts, errors.ts, logger.ts, cookies.ts, metadata.ts
  hooks/
  types/
  config/
```

## Fullstack additions (Repo B only)

- `lib/dal/items.ts` — pattern-only Data Access Layer example: auth check → ownership check →
  data fetch, using a mock session and mock in-memory data (both marked with `TODO` comments for
  where the optional auth and database modules plug in). Both Server Components and
  Server Actions call into the DAL — neither talks to "the database" directly.
- `app/api/example/route.ts` — public GET Route Handler, calls the DAL. Note: GET Route Handlers
  default to `no-store`/dynamic rendering in Next.js 16 — caching is opt-in
  (`export const dynamic = "force-static"` + a revalidate value).
- `lib/actions/items.ts` + `app/demo/items/` — one Server Action (`addItemAction`) wired
  end-to-end: `app/demo/items/page.tsx` (Server Component) lists items via the DAL,
  `add-item-form.tsx` (Client Component) uses React's `useActionState` to submit the form, call
  the action, call the DAL, and render a typed result (`{ ok: true, item } | { ok: false, error }`).
  This is the default mutation pattern for this repo — visit `/demo/items` to see it live.
- `lib/db/` — intentionally empty (`.gitkeep` only). Pull `@boilerplate/drizzle` to fill this in;
  `lib/dal/*.ts` is written to swap its mock data source for
  real Drizzle queries without changing its exported function signatures.

## Backend compatibility (implementation)

- `lib/api-client.ts` — `apiFetch<T>()`, a typed fetch wrapper. Base URL comes from `API_URL`
  (server-only, preferred server-side) or `NEXT_PUBLIC_API_URL` (browser-side, only option
  client-side). Response types are dev-supplied (`T` defaults to `unknown`) — see the `TODO`
  comment in the file for hand-writing vs. OpenAPI-codegen options.
- `app/api/proxy/[...path]/route.ts` — **example-only** pass-through proxy (GET only), defaults to
  `https://httpbin.org` as a development endpoint. Replace `EXTERNAL_API_URL` with your real
  backend, or delete the file if you're using direct client fetch instead.
- `lib/auth/` — intentionally empty (`.gitkeep` only). Since this repo can have Next.js own auth
  (unlike Repo A), pull `@boilerplate/better-auth` into this folder when
  you need real sessions. If instead an *external* backend owns login/sessions even in this repo,
  use the `external-auth-adapter` item (cookie-based or token-based variant) the same way Repo A
  does.
- `BACKEND-REQUIREMENTS.md` at the repo root — hand this to whoever owns the backend: CORS
  origins, credentials flag, cookie settings, base URL contract.

### Two connection patterns

1. **Direct client fetch** — simplest. Call `apiFetch()` (or plain `fetch`) straight from a
   Client Component. Requires the backend to allow CORS (`Access-Control-Allow-Origin` for your
   frontend origin, plus `Access-Control-Allow-Credentials` if using cookies).
2. **Proxy via Route Handler** — call your own `/api/proxy/...` instead. The browser sees a
   same-origin request (no CORS needed, cookies can use `SameSite=Lax`), and the real backend URL
   never reaches the client. This is infra glue living in the frontend, not backend business
   logic — see `app/api/proxy/[...path]/route.ts`.

## Backend compatibility (architecture)

This repo owns part of its own backend (Route Handlers + Server Actions, see "Fullstack
additions" above) but can still call out to external services — the pattern below covers that
external-service case, same as Repo A:

- **Direct client fetch** — simplest; backend must allow CORS (with credentials if using
  cookies).
- **Proxy via Route Handler** — a couple of thin pass-through Route Handlers can hide the real
  backend URL from the browser and sidestep CORS (same-origin from the browser's view). Infra
  glue, not business logic.
- **Auth** — if the backend owns login/sessions, pull the `external-auth-adapter` registry item
  (cookie-based or token-based variant) instead of a full auth module.

CORS/cookie configuration (`Access-Control-Allow-Origin`, `Allow-Credentials`, cookie
`SameSite`/`Secure`) is a backend-side requirement — this repo can't solve it from the frontend
alone.

## Error handling

- `app/error.tsx` / `app/global-error.tsx` — route-level and root-layout error boundaries.
- `app/not-found.tsx`, `app/loading.tsx` — 404 and Suspense fallback.
- `lib/errors.ts` — typed `AppError`/`ValidationError`/`ApiError` classes plus
  `toErrorResponse()`, a mapper for Route Handlers/Server Actions to turn thrown errors into a
  consistent response shape.
- `lib/logger.ts` — console-backed logger with a swappable sink (`setLogSink`) so the registry's
  `sentry-monitoring` integration can be plugged in later without touching call sites.

## Security

- `proxy.ts` — Next 16 native CSP nonce support. A fresh nonce is generated per request, set on
  the `Content-Security-Policy` header, and auto-injected into framework/page scripts and any
  `<Script nonce>`. No third-party CSP library used.
- **Tradeoff**: nonce-based CSP requires dynamic rendering for any page that needs the nonce
  applied (see `connection()` in Next's docs) — this disables ISR/PPR and CDN caching for those
  pages. For static-heavy apps that can't afford that, the alternative is Next's experimental
  Subresource Integrity (SRI) mode (`experimental.sri.algorithm` in `next.config.ts`), which
  keeps static generation intact by hashing script files at build time instead of using nonces.
  Not implemented here — pick one based on how much of the app needs to stay static.
- `lib/cookies.ts` — cookie helpers defaulting to `httpOnly: true`, `secure` in production,
  `sameSite: "lax"`.
- `.github/dependabot.yml` — zero-config weekly dependency updates (npm + GitHub Actions). Swap
  for [Renovate](https://docs.renovatebot.com/) if you need custom scheduling/grouping.

## UI config

Tailwind v4 (CSS-first, `@theme` in `src/app/globals.css`) and `lib/utils.ts`'s `cn()` helper are
set up, but **no components are installed** — `components/ui/` stays empty on purpose. This repo
is already initialized for shadcn and configured to use the deployed registry. Do not run
`shadcn init` or `shadcn registry add` in this starter; add the items you need directly:

```bash
pnpm dlx shadcn@latest add @boilerplate/button @boilerplate/input
```

`components.json` holds the config that makes this work — path aliases, the Tailwind CSS entry
point, and the deployed `@boilerplate` registry namespace. Keep it in the project because every
future `shadcn add` command reads that file.

Pulled components land in `components/ui/` (and `components/forms/`, `lib/`) and are rethemed
onto the OKLCH tokens in `globals.css` — change `--primary` there and every pulled component
follows. Transitive registry dependencies resolve automatically: pulling `form-rhf-zod` also
brings `form-field`, `button`, `input`, `label` and the rest.

## SEO

- `app/sitemap.ts`, `app/robots.ts`, `app/manifest.json` — working templates, driven by
  `config/site.ts`.
- `lib/metadata.ts` — `buildMetadata()` builds a consistent `Metadata` object (title, description,
  canonical, Open Graph, Twitter card) so pages don't hand-roll each field. Root layout sets the
  title template (`%s | ${siteConfig.name}`); pages just pass a `title`. Note: Next.js doesn't
  apply a layout's title template to a page in the *same* route segment — see `app/about/page.tsx`
  for a working example (`app/page.tsx` shows the untemplated case, since it shares the root
  segment with the layout).
- `app/opengraph-image.tsx` — generated OG image example via `next/og`.

## Testing

- **Vitest + React Testing Library** — unit/component tests. Config in `vitest.config.mts`,
  examples in `__tests__/` (`utils.test.ts` for a plain function, `not-found.test.tsx` for a
  synchronous component). Vitest can't render `async` Server Components — that's what Playwright
  is for.
- **Playwright** — E2E, default tier (not optional) since it's the only way to cover `async`
  Server Components. Config in `playwright.config.ts`, example in `e2e/smoke.spec.ts`. Starts its
  own dev server against `pnpm dev`.

```bash
pnpm test        # vitest
pnpm test:e2e    # playwright (needs browsers: pnpm exec playwright install)
```

## Code quality

No Git-hook manager is installed. Run `pnpm lint`, `pnpm typecheck`, and `pnpm test` explicitly
before opening a pull request; CI runs the same checks for every change.

## CI/CD

`.github/workflows/ci.yml` — `lint`, `typecheck`, and `test` run in parallel; `build` runs once
those three pass (caches `.next/cache` keyed on the lockfile + `src/`); `e2e` runs after `build`,
rebuilds (cache-assisted) and runs Playwright against the production `output: standalone` server,
uploading the HTML report as an artifact on failure. Provider-agnostic in spirit — porting to
GitLab CI or Azure DevOps means translating the same 5 jobs and the pnpm/Node caching step; both
have first-party pnpm+Node cache actions/templates, no fundamental blocker either way.

## Docker

3-stage `Dockerfile` (`deps` → `builder` → `runner`), `node:24-alpine`, `output: "standalone"` in
`next.config.ts`. `pnpm build` auto-copies `public/` and `.next/static` into `.next/standalone`
via a `postbuild` script, so `node .next/standalone/server.js` (the `start` script) and the Docker
image both boot the same way — **not** `next start`, which doesn't work once `output: "standalone"`
is set.

```bash
docker build -t nextjs-frontend-boilerplate .
docker run -p 3000:3000 nextjs-frontend-boilerplate
```

`docker-compose.yml` runs the app alone by default; DB/Redis services are stubbed out in comments,
ready to uncomment once those registry modules are pulled in.

Note: `next/font/google` fetches font files at build time, so both CI and Docker builds need
network access during `pnpm build` — no way around this without switching to local/self-hosted
fonts.

**Package manager pin**: `packageManager` remains pinned to the tested `pnpm@10.x` release for
reproducible local, CI, and deployment installs. Upgrade the package-manager major separately and
regenerate the lockfile when that change is intentionally verified.

# Developer guide

Day-to-day reference for running AutoKPO locally.

## Prerequisites

| Tool    | Version           | Notes                    |
| ------- | ----------------- | ------------------------ |
| Node.js | 24.x (`>=24 <25`) | `.nvmrc` pins `v24.18.0` |
| pnpm    | 11.x              | Enabled via `corepack`   |

### Node 24 setup

If your default Node is not 24, use one of these:

```bash
# nvm
nvm install
nvm use

# Homebrew (macOS)
brew install node@24
echo 'export PATH="/opt/homebrew/opt/node@24/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Enable pnpm:

```bash
corepack enable
corepack prepare pnpm@11.9.0 --activate
```

## First-time setup

```bash
# 1. Install dependencies (from repo root)
pnpm install

# 2. App env files
cp apps/app/.env.example apps/app/.env
cp apps/app/.dev.vars.example apps/app/.dev.vars

# 3. Fill in secrets (see Environment variables below)

# 4. Apply local D1 migrations
pnpm db:migrate:local

# 5. MCP (optional, for AI-assisted development)
cp .mcp.example.json .mcp.json
cp .mcp.example.json .cursor/mcp.json
# Replace YOUR_API_KEY in context7 with your key from https://context7.com/dashboard
```

## Start the app

From the **repo root** — starts both the PWA and the marketing website:

```bash
pnpm dev
```

| Service                    | URL                    |
| -------------------------- | ---------------------- |
| AutoKPO app (PWA + Worker) | http://localhost:5173/ |
| Marketing website          | http://localhost:4321/ |

Start only the app (no website):

```bash
cd apps/app && pnpm -s dev
```

Start only the website:

```bash
cd apps/website && pnpm -s dev
```

## Stop the app

From the **repo root** (works from any terminal):

```bash
pnpm stop
```

This sends a graceful shutdown signal to the Turbo dev process and runs Astro's official `astro dev stop` for the website.

**In the terminal running `pnpm dev`:** press `Ctrl+C` — same graceful shutdown.

> Use `pnpm dev` from the repo root (not raw `turbo run dev`) so `pnpm stop` can find the running process via `.dev-server.pid`.

When running a single package directly (`cd apps/app && pnpm dev`), stop it with `Ctrl+C` in that terminal. For the website only, `cd apps/website && pnpm -s astro dev stop` also works.

## Environment variables

### `apps/app/.env` (public, bundled into the browser)

| Variable                     | Required | Notes                                                 |
| ---------------------------- | -------- | ----------------------------------------------------- |
| `VITE_TURNSTILE_SITE_KEY`    | yes      | Use test key `1x00000000000000000000BB` for local dev |
| `VITE_POSTHOG_PROJECT_TOKEN` | no       | Analytics — no-ops when unset                         |
| `VITE_POSTHOG_HOST`          | no       | e.g. `https://eu.i.posthog.com`                       |

### `apps/app/.dev.vars` (server-side secrets, never committed)

| Variable                                    | Required | Notes                                                                     |
| ------------------------------------------- | -------- | ------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`                        | yes      | `openssl rand -base64 32`                                                 |
| `RESEND_API_KEY`                            | yes*     | For email OTP sign-in. Sandbox only delivers to your Resend account email |
| `TURNSTILE_SECRET_KEY`                      | yes      | Use test key `1x0000000000000000000000000000000AA` for local dev          |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no       | OAuth — optional for local dev                                            |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | no       | OAuth — optional for local dev                                            |

\* Required only if you want to test email sign-in. Core KPO features work offline without auth.

Restart the dev server after changing `.env` or `.dev.vars`.

### Turnstile (captcha)

For local dev, the test keys in `.env.example` / `.dev.vars.example` work out of the box.

For production or domain-restricted testing:

1. [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Turnstile** → **Add widget**
2. Add `localhost` (and your production domain) to allowed domains
3. Copy **site key** → `apps/app/.env` (`VITE_TURNSTILE_SITE_KEY`)
4. Copy **secret key** → `apps/app/.dev.vars` (`TURNSTILE_SECRET_KEY`)

### Email sign-in (Resend)

Local emails send from `AutoKPO <autokpo@resend.dev>` (configured in `wrangler.jsonc`). In Resend's sandbox, OTP emails only arrive at the email address on your Resend account.

## MCP setup (Cursor / Claude Code)

Copy the example and add your Context7 API key:

```bash
cp .mcp.example.json .mcp.json          # Claude Code (gitignored)
cp .mcp.example.json .cursor/mcp.json   # Cursor
```

Servers included:

| Server         | API key | Purpose                  |
| -------------- | ------- | ------------------------ |
| `heroui-react` | no      | HeroUI v3 component docs |
| `context7`     | yes     | Third-party library docs |
| `astro-docs`   | no      | Astro documentation      |

Reload Cursor after editing: `Cmd+Shift+P` → **Developer: Reload Window**.

## Common commands

Run from the **repo root** unless noted.

```bash
pnpm dev              # start all dev servers
pnpm stop             # gracefully stop all dev servers
pnpm build            # production build (all packages)
pnpm test             # run all tests

pnpm db:migrate:local # apply D1 migrations to local DB
pnpm db:generate      # generate migration after schema change (apps/app)
```

App-specific (from `apps/app/`):

```bash
pnpm -s dev                   # start app only
pnpm -s test                  # run Vitest
pnpm -s test src/foo.spec.ts  # run a single test file
pnpm -s build                 # typecheck + production build
pnpm -s i18n:extract          # extract translatable strings
pnpm -s generate:worker-types # after wrangler.jsonc changes
```

Linting (do not use root `pnpm lint` — run directly):

```bash
cd apps/app && pnpm -s eslint .
pnpm -s prettier --write --log-level=error apps/app   # from repo root
```

## Troubleshooting

### `Unsupported environment (bad pnpm and/or Node.js version)`

You are not on Node 24. Run `node -v` — it should print `v24.x.x`. See [Node 24 setup](#node-24-setup).

### `Another astro dev server is already running`

A previous dev session did not shut down cleanly:

```bash
pnpm stop
pnpm dev
```

### `EADDRINUSE` on port 5173 or 4321

Another process is still bound to the port. Try `pnpm stop` first. If the error persists, find what is using the port and stop that process normally:

```bash
lsof -i :5173
lsof -i :4321
```

### Better Auth warning about `BETTER_AUTH_SECRET`

Generate a new secret and update `apps/app/.dev.vars`:

```bash
openssl rand -base64 32
```

### Changes to env files not picked up

Restart the dev server (`Ctrl+C`, then `pnpm dev`). Vite reloads on `.env` changes, but `.dev.vars` changes are safest with a full restart.

## Project layout

```
apps/
  app/       — React PWA + Cloudflare Worker (main product)
  website/   — Astro marketing site
packages/
  eslint-config/ — shared ESLint preset
openspec/    — feature specs and architecture decisions
```

Deeper docs:

- [`apps/app/README.md`](apps/app/README.md) — app architecture, deployment
- [`apps/app/docs/`](apps/app/docs/) — sync, E2EE, CSP, migrations
- [`apps/app/AGENTS.md`](apps/app/AGENTS.md) — coding conventions
- [`apps/website/README.md`](apps/website/README.md) — website setup

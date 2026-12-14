# Christus Veritas Technologies

The CVT website, admin app, and the API behind them, in one pnpm + Turborepo workspace.

| App | What it is | Dev port |
| --- | --- | --- |
| `apps/web` | Public site (Next.js 16). Portfolio and case studies (`/work/<slug>`), the project request form (`/start`), contact drawer, and `/pay/<code>` payment pages. | 3001 |
| `apps/admin` | Admin app (Next.js 16). Leads, customers, invoices, payment links. | 3002 |
| `apps/server` | API (Hono on Node). The only app that talks to the database. | 3000 |

Both front ends call the API through their own `/api/*` paths, and Next.js proxies those to the server (`rewrites` in each `next.config.ts`). Browsers only ever talk to the site they're on, so there's no CORS, and the admin session cookie stays on the admin domain.

```
browser ──> web   /api/claim, /api/contact ──┐
browser ──> admin /api/admin/*  ─────────────┼──> server (Hono) ──> PostgreSQL
web (server-rendered /pay/<code>) ───────────┘
```

## Packages

- `packages/brand`: the CVT design system: tokens, `CVTMark`, `Lockup`, `NeonPanel`, `Button`, form fields, `Modal`/`Drawer`, `Tabs`, motion helpers, money/date formatting and the brand CSS. Both front ends render these same components. The web app keeps its old import paths (`@/components/ui/Button`, `@/lib/tokens`, …) as thin re-exports.
- `packages/validators`: zod schemas shared by the forms and the API (`public.ts` for the site, `admin.ts` for the admin).
- `packages/db`: Prisma 7 schema, migrations, and client.
- `packages/env`: typed environment variables (`env/api` for the server).
- `packages/ui`: shadcn/ui primitives and Tailwind base (toasts, etc.).

## API

Public (proxied by the site):

- `POST /claim`: save a project request from `/start`
- `POST /contact`: save an enquiry
- `GET /pay/:code`: public view of a payment link (says whether EcoCash is on, and the last EcoCash try)
- `POST /pay/:code/ecocash`: send an EcoCash prompt through Paynow for the link's amount (`{ phone }`)
- `GET /pay/:code/payments/:reference`: how an EcoCash payment is going (the pay page asks every few seconds)
- `POST /paynow/result`: Paynow's result posts (the site proxies `/api/paynow/result` here)
- `GET /health`

Admin (proxied by the admin app at `/api/admin/*`; everything except sign-in needs the session cookie):

- `POST /admin/auth/login`, `POST /admin/auth/logout`, `GET /admin/auth/me`
- `GET /admin/stats`
- `/admin/claims`, `/admin/enquiries`, `/admin/customers`, `/admin/invoices`, `/admin/payment-links`

The admin app uses Hono's typed client (`hc<AppType>`), so a change to a route's input or output is a type error in the admin until it's updated.

Sign-in is one account from the environment (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Sessions are signed, httpOnly cookies lasting 7 days. They're signed with `AUTH_SECRET`, or, if that isn't set, with a key derived from the admin login, so changing the password signs everyone out. After 10 failed sign-ins in 10 minutes, an IP has to wait.

## Admin app

There are five sections in the sidebar:

- **Dashboard**: paid this month, outstanding, new leads, recent activity.
- **Leads**: project requests (with review status) and enquiries (open/handled). "Make customer" turns a request into a customer.
- **Customers**: list, create, view (billed/owed, invoices, links) and edit.
- **Invoices**: create with line items, edit, mark sent/paid/void, and print or save as PDF. Numbers are `CVT-00001` onwards.
- **Payment links**: a shareable `https://<site>/pay/<code>` page showing the amount and how to pay, with a WhatsApp share button. With Paynow set up, the page has a "Pay with EcoCash" form; your written instructions (bank details and so on) show under it as the other way to pay. Marking a link paid also marks its invoice paid. The link's page lists its EcoCash payments, with a "Check with Paynow" button.
- **Invoices** also get a one-tap pay link for the whole amount ("EcoCash pay link"), copied to the clipboard and printed on the invoice as "Pay online with EcoCash".

## EcoCash through Paynow

1. The client opens `/pay/<code>`, types their EcoCash number and taps **Pay with EcoCash**.
2. The server asks Paynow (`remotetransaction`, method `ecocash`) to send a prompt to that phone for exactly the link's amount, and stores the poll URL Paynow gives back.
3. The client approves the prompt with their EcoCash PIN. The page asks the API every 4 seconds; the API polls Paynow with the stored poll URL.
4. When Paynow says paid, for our reference and the exact amount, the link becomes **Paid**, and so does its invoice. The pay page switches to "All settled".

Paynow's result post (to `PUBLIC_SITE_URL/api/paynow/result`) is checked against its hash and only makes the server poll sooner; it never marks anything paid by itself. A background sweep keeps polling pending payments (every 10 s at first, then less often, giving up after 3 days), so a payment is captured even if the client closes the page. A paid answer with the wrong amount is not applied and shows as Failed for you to check.

Settings (server): `PAYNOW_INTEGRATION_ID`, `PAYNOW_INTEGRATION_KEY`, `PAYNOW_AUTH_EMAIL` (all three switch EcoCash on), `PAYNOW_CURRENCY` (`USD` by default; links in other currencies keep written instructions only), `PAYNOW_API_URL` (defaults to `https://www.paynow.co.zw`). `PUBLIC_SITE_URL` must be the live site address, because Paynow posts results there.

## Local development

```bash
pnpm install
cp apps/server/.env.example apps/server/.env   # set DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD
cp apps/web/.env.example apps/web/.env
cp apps/admin/.env.example apps/admin/.env
pnpm run db:migrate                            # create the database and apply migrations
pnpm run dev                                   # server :3000, web :3001, admin :3002
```

`packages/db` reads `DATABASE_URL` from `apps/server/.env`. After changing the schema, run `pnpm run db:migrate` again; it writes a new migration to `packages/db/prisma/migrations`. Commit those files.

Scripts: `dev`, `dev:web`, `dev:admin`, `dev:server`, `build`, `check-types`, `db:migrate`, `db:generate`, `db:studio`.

## CI and automerge

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`. It has three jobs:

- **Typecheck and build:** typechecks every package and builds the server, site and admin. It also checks that both front ends proxy to `API_URL`.
- **API and database:** applies the migrations to an empty PostgreSQL 18 database and fails if `schema.prisma` has changes without a migration. Then it starts the server and runs `apps/server/test/smoke.mjs` (applications, customers, invoices, payment links and sign-in).
- **Docker Compose file:** validates `docker-compose.yml`.

When all three pass, the **Automerge** job merges the pull request into `main` with a merge commit. It skips drafts, pull requests from forks, and pull requests labelled `no-automerge`. Add that label, or open the PR as a draft, when you want to hold a PR for review.

## Deployment (Docker Compose / Coolify)

`docker-compose.yml` runs everything: `db` (PostgreSQL 18), `server`, `web` and `admin`. One Dockerfile, inlined in the compose file, builds the workspace once, and each service starts from its own final stage. The server applies pending Prisma migrations on every start. `web` and `admin` wait for the server to be healthy.

Environment variables:

- Required: `POSTGRES_PASSWORD` (letters and numbers only, because it goes into a URL), `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (8+ characters).
- Recommended: `PUBLIC_SITE_URL`, the public site's address (e.g. `https://christusveritastech.co.zw`), used in payment links. Also `AUTH_SECRET`, a long random string.
- Optional: `POSTGRES_USER` (default `postgres`) and `POSTGRES_DB` (default `cvt`).

To run it locally:

```bash
POSTGRES_PASSWORD=change-me ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=change-me-please docker compose up -d --build
```

Add `ports` to `web`/`admin` to reach them from your machine.

On Coolify, use the **Docker Compose** build pack, with base directory `/` and Docker Compose location `/docker-compose.yml`. Set the variables above, then give each service a domain:

- `web`: your site, e.g. `https://christusveritastech.co.zw:3000`
- `admin`: e.g. `https://admin.christusveritastech.co.zw:3000`
- `server`: no domain (it is internal)

Database data persists in the `cvt-postgres` volume.
